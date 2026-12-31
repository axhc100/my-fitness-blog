#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
FitKit 一键发布 & IndexNow 流式推送小程序
自动检测 content/ 下新增或修改的文章 -> Git Commit & Push -> IndexNow 流式推送
"""

import os
import re
import subprocess
import sys

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
HOST = "www.fitkit.top"


def run_cmd(cmd, check=True):
    return subprocess.run(
        cmd,
        cwd=REPO_ROOT,
        text=True,
        encoding="utf-8",
        errors="replace",
        capture_output=True,
        check=check,
    )


def detect_pending_articles():
    res = run_cmd(["git", "status", "--porcelain", "-uall", "content/"])
    files = []
    slugs = []
    urls = []

    for raw_line in res.stdout.splitlines():
        if not raw_line.strip():
            continue
        # Format: "XY path" or "XY old -> new"
        rel_path = raw_line[3:].strip().strip('"').replace("\\", "/")
        if " -> " in rel_path:
            rel_path = rel_path.split(" -> ")[-1].strip('"')
        if not rel_path.endswith(".md"):
            continue
        files.append(rel_path)
        m = re.match(r"^content/(en|zh)/[^/]+/([^/]+)\.md$", rel_path)
        if m:
            lang, slug = m.group(1), m.group(2)
            if slug not in slugs:
                slugs.append(slug)
            url = f"https://{HOST}/{lang}/blog/{slug}/"
            if url not in urls:
                urls.append(url)

    return files, slugs, sorted(urls)


def main():
    auto_yes = "--yes" in sys.argv or "-y" in sys.argv

    print("=" * 60)
    print("  FitKit 文章一键发布 & IndexNow 流式推送工具")
    print("=" * 60)

    files, slugs, urls = detect_pending_articles()
    if not files:
        print("\n[提示] 当前 content/ 目录下没有检测到新增或修改的文章。")
        print("请先将中英文 .md 文章放入 content/en/ 和 content/zh/ 后再运行。")
        return 0

    if len(slugs) == 1:
        readable = slugs[0].replace("-", " ")
        default_msg = f"content: add {readable} for zh and en"
    else:
        default_msg = f"content: publish {len(slugs)} articles ({', '.join(slugs[:3])})"

    print(f"\n检测到 {len(files)} 篇待发布文件:")
    for f in files:
        print(f"  - {f}")

    print(f"\n将提交到 GitHub (main 分支)，提交信息:")
    print(f"  {default_msg}")

    print(f"\n推送完成后将流式提交以下 {len(urls)} 条 URL 至 IndexNow (Bing/Yandex):")
    for u in urls:
        print(f"  - {u}")

    if not auto_yes:
        print("\n" + "-" * 60)
        choice = input("按 [回车 Enter] 立即执行发布，输入自定义提交信息可覆盖默认信息，输入 q 取消: ").strip()
        if choice.lower() == "q":
            print("[已取消] 未做任何更改。")
            return 0
        commit_msg = choice if choice else default_msg
    else:
        commit_msg = default_msg

    print("\n[1/3] 正在执行 git add & git commit...")
    add_res = run_cmd(["git", "add", *files], check=False)
    if add_res.returncode != 0:
        print(f"[错误] git add 失败:\n{add_res.stderr}")
        return 1

    commit_res = run_cmd(["git", "commit", "-m", commit_msg], check=False)
    if commit_res.returncode != 0:
        print(f"[错误] git commit 失败:\n{commit_res.stdout}\n{commit_res.stderr}")
        return 1
    print(commit_res.stdout.strip())

    print("\n[2/3] 正在推送到 GitHub (origin main)...")
    push_res = run_cmd(["git", "push", "origin", "main"], check=False)
    if push_res.returncode != 0:
        print(f"[错误] git push 失败:\n{push_res.stdout}\n{push_res.stderr}")
        return 1
    print(push_res.stdout.strip() or push_res.stderr.strip() or "Push 成功!")

    print("\n[3/3] 正在流式推送至 IndexNow (Bing/Yandex)...")
    idx_script = os.path.join(os.path.dirname(__file__), "submit_indexnow.py")
    idx_res = run_cmd([sys.executable, idx_script, *urls], check=False)
    print(idx_res.stdout.strip())
    if idx_res.stderr.strip():
        print(idx_res.stderr.strip())

    print("\n" + "=" * 60)
    print("  全部完成！Cloudflare Pages 约 1-2 分钟后自动上线。")
    print("=" * 60)
    return 0


if __name__ == "__main__":
    sys.exit(main())
