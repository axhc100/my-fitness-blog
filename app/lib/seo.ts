import fs from "fs";
import path from "path";
import matter from "gray-matter";
import type { Metadata } from "next";

export const SITE_URL = "https://www.fitkit.top";
export const SITE_NAME = "FitKit";
export const LANGUAGES = ["en", "zh"] as const;
export type Lang = (typeof LANGUAGES)[number];

export const TOOL_SLUGS = ["splits", "macro", "bfp", "bmr", "water", "ibw", "hr", "bmi", "1rm", "protein", "fat-loss", "volume"] as const;

export type Article = {
  slug: string;
  title: string;
  description: string;
  date: string;
  image?: string;
  category?: string;
  tags?: string[];
};

const homeSeo = {
  en: {
    title: "FitKit - Free Fitness Calculators, Health Tools and Training Guides",
    description:
      "Use FitKit free fitness calculators, macro tracking tools, body fat calculators, BMR & TDEE formulas, hydration targets, flexibility tracking, and evidence-based workout guides.",
    keywords: [
      "FitKit",
      "fitness calculator",
      "macro calculator",
      "body fat calculator",
      "BMR calculator",
      "TDEE calculator",
      "health tools",
      "workout guides",
    ],
  },
  zh: {
    title: "FitKit - 免费健身计算器、健康工具与训练指南",
    description:
      "FitKit 提供免费科学健身计算器与训练指南：包含 BMR 基础代谢与 TDEE 计算、三大营养素宏量配比、体脂率测算、每日饮水量、标准体重与燃脂心率，助力科学增肌减脂与健康生活。",
    keywords: [
      "FitKit",
      "健身计算器",
      "三大营养素计算器",
      "体脂率计算器",
      "基础代谢计算器",
      "TDEE计算器",
      "健康工具",
      "健身指南",
    ],
  },
} satisfies Record<Lang, { title: string; description: string; keywords: string[] }>;

const toolSeo = {
  en: {
    splits: ["Splits Progression Tracker - Flexibility & Hip Mobility Guide", "Track front and middle splits range of motion with biomechanical progression metrics. Includes PNF stretching principles, sarcomere lengthening science, and injury prevention."],
    macro: ["Macro Calculator (Protein, Carbs, Fats) - Flexible Dieting & IIFYM", "Calculate evidence-based macronutrient targets (protein, carbohydrates, fats) tailored for cutting, clean bulking, or body recomposition according to ISSN sports nutrition guidelines."],
    bfp: ["Body Fat Calculator (US Navy & BMI Method) - Lean Mass & Fat Percentage", "Calculate your body fat percentage using the US Navy tape circumference method and BMI equations. Track body recomposition, visual progress, and visceral fat categories."],
    bmr: ["BMR Calculator | Basal Metabolic Rate & TDEE", "Calculate Basal Metabolic Rate (BMR) with the Mifflin-St Jeor equation, determine TDEE by physical activity level, and discover calorie deficit and bulk targets."],
    water: ["Daily Water Intake Calculator - Personalized Hydration Target", "Calculate your optimal daily fluid intake based on body weight and exercise sweat rate according to American College of Sports Medicine (ACSM) hydration standards."],
    ibw: ["Ideal Body Weight Calculator (Devine Formula & WHO Healthy Range)", "Find your ideal body weight (IBW) based on height using the clinical Devine formula and WHO BMI healthy benchmarks. Includes musculoskeletal limitations."],
    hr: ["Target Heart Rate Calculator (Tanaka & Karvonen) - Zone 2 Fat Burning", "Calculate your peak fat oxidation zone (Zone 2) and maximal heart rate using the Tanaka equation and Karvonen heart rate reserve method."],
    bmi: ["BMI Calculator | Body Mass Index & Healthy Weight Evaluation - FitKit", "Calculate your Body Mass Index (BMI) using WHO standard formula. Get weight categories, health risks insights, and personalized fitness guidance."],
    "1rm": ["1RM Calculator | One-Rep Max & Training Percentage Chart - FitKit", "Calculate your One-Rep Max (1RM) using the scientifically validated Epley formula. Generates complete training percentage loads (50%–95%) for squat, bench press, and deadlift."],
    protein: ["Daily Protein Calculator | Evidence-Based Intake by Goal & Weight - FitKit", "Calculate optimal daily protein requirements based on ISSN and ACSM guidelines. Tailored targets for muscle hypertrophy, fat loss, and healthy maintenance with per-meal distribution."],
    "fat-loss": ["Fat Loss Calculator | Calorie Deficit & Target Date Predictor - FitKit", "Calculate your realistic fat loss timeline, estimated target completion date, and safe weekly rate of weight loss based on evidence-based 7,700 kcal energy deficit science."],
    volume: ["Training Volume Calculator | Sets, Reps, Load & MEV/MAV/MRV Landmarks - FitKit", "Calculate muscle group training volume loads (Sets × Reps × Weight) and evaluate your weekly hypertrophy landmarks against MEV, MAV, and MRV to optimize gains and prevent overtraining."],
  },
  zh: {
    splits: ["一字马横叉/竖叉进度打卡 - 髋关节活动度与柔韧性科学训练", "基于运动神经力学与本体感觉神经肌肉易化术（PNF），科学记录横叉与竖叉下落距离与开胯角度，打破牵张反射与韧带僵硬。"],
    macro: ["三大营养素比例计算器 (蛋白质/碳水/脂肪) - 循证运动营养配比", "基于国际运动营养学会（ISSN）标准，个性化测算减脂缺口、增肌盈余与维持期的蛋白质、碳水化合物及健康脂肪克数分配。"],
    bfp: ["体脂率计算器 (美国海军体围法 & BMI双模式) - 身体成分与骨骼肌分析", "支持美国海军体围测量法与 BMI 两种算法，输入腰围、颈围、身高体重即可精准测算体脂百分比、去脂体重与体型分布。提供人体测量学科学依据、健康区间诊断与减脂目标建议，免费在线使用，无需注册，测算结果可保存对照。测算结果对照健康区间表解读，明确当前体脂水平与目标差距，并可结合站内蛋白质与热量计算器制定减脂或增肌计划。"],
    bmr: ["BMR计算器｜基础代谢与TDEE每日热量计算", "用 Mifflin-St Jeor 公式算基础代谢（BMR），按活动水平算每日总消耗（TDEE），并给出减脂、维持、增肌三档热量。"],
    water: ["每日饮水量动态计算器 - 科学补水与运动出汗量补偿", "根据美国运动医学会（ACSM）与国家医学院指南，基于体重代谢质量与运动排汗消耗，动态计算每日个性化饮水与电解质需求。"],
    ibw: ["标准理想体重计算器 (Devine 经典公式 & WHO 健康范围)", "采用临床药理学与世界卫生组织（WHO）公认的 Devine 理想体重计算方程，结合身高与骨架测算健康适宜体重区间。"],
    hr: ["靶心率与黄金燃脂区间计算器 (Tanaka公式 & Karvonen储备心率)", "基于 Tanaka 现代最大心率修正方程与 Karvonen 储备心率法，精准计算 Zone 2 最佳脂肪氧化心率区间，提升有氧心肺耐力。"],
    bmi: ["BMI 计算器 | 在线身体质量指数测算与健康体重评估 - FitKit", "基于世界卫生组织（WHO）通用标准，输入身高体重快速计算 BMI 数值，提供科学体型分级、解读健康风险及体脂评估建议。"],
    "1rm": ["1RM 计算器 | 最大力量估算与力量训练百分比对照表 - FitKit", "基于经典 Epley 力量科学公式，输入测试重量与完成次数，精准估算深蹲、卧推、硬拉的 1RM 最大单次重量，并提供 50%~95% 训练强度负荷表。"],
    protein: ["每日蛋白质需求计算器 | 增肌减脂摄入量与按餐分配 - FitKit", "基于国际运动营养学会（ISSN）循证标准，根据体重与健身目标（维持、增肌、减脂）精准计算每日蛋白质克数、分餐摄入量及常见高蛋白食物换算。"],
    "fat-loss": ["减脂速度预测与目标日期计算器 | 7700大卡热量缺口模型 - FitKit", "基于 7700 大卡脂肪热量守恒模型，根据当前体重、目标体重与每日热量缺口，科学推算所需减重天数、预计达标日期与每周减重速率，避开极端节食误区。"],
    volume: ["训练容量计算器 | 肌群周总容量与 MEV/MAV/MRV 容量地标对照 - FitKit", "基于肌肥大训练力学（组数 × 次数 × 重量），精准核算各肌群周总容量与全周负荷，对照 MEV 维持、MAV 适应与 MRV 恢复极限地标，科学规划训练周期。"],
  },
} satisfies Record<Lang, Record<(typeof TOOL_SLUGS)[number], [string, string]>>;

export function absoluteUrl(pathname = "") {
  if (!pathname) return SITE_URL;
  return `${SITE_URL}${pathname.startsWith("/") ? pathname : `/${pathname}`}`;
}

export function getHomeSeo(lang: Lang) {
  return homeSeo[lang] ?? homeSeo.en;
}

export function getToolSeo(lang: Lang, slug: (typeof TOOL_SLUGS)[number]) {
  return toolSeo[lang][slug] ?? toolSeo.en[slug];
}

export function getMdFilesRecursive(dirPath: string): string[] {
  if (!fs.existsSync(dirPath)) return [];

  return fs.readdirSync(dirPath).flatMap((file) => {
    const fullPath = path.join(dirPath, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) return getMdFilesRecursive(fullPath);
    return file.endsWith(".md") ? [fullPath] : [];
  });
}

export function findMdFileRecursive(dirPath: string, targetSlug: string): string | null {
  if (!fs.existsSync(dirPath)) return null;

  for (const file of fs.readdirSync(dirPath)) {
    const fullPath = path.join(dirPath, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      const found = findMdFileRecursive(fullPath, targetSlug);
      if (found) return found;
    } else if (file.endsWith(".md") && path.basename(file, ".md") === targetSlug) {
      return fullPath;
    }
  }

  return null;
}

export function getArticles(lang: Lang): Article[] {
  const contentDir = path.join(/* turbopackIgnore: true */ process.cwd(), "content", lang);

  return getMdFilesRecursive(contentDir)
    .map((filePath) => {
      const fileContent = fs.readFileSync(filePath, "utf-8");
      const { data, content } = matter(fileContent);
      const image = content.match(/!\[[^\]]*]\(([^)]+)\)/)?.[1] ?? data.image;

      return {
        slug: path.basename(filePath, ".md"),
        title: data.title || path.basename(filePath, ".md"),
        description: data.description || "",
        date: data.date instanceof Date ? data.date.toISOString().split("T")[0] : String(data.date || "").split("T")[0],
        image,
        category: data.category || undefined,
        tags: Array.isArray(data.tags) ? data.tags : undefined,
      };
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function getArticle(lang: Lang, slug: string) {
  const filePath = findMdFileRecursive(
    path.join(/* turbopackIgnore: true */ process.cwd(), "content", lang),
    slug
  );
  if (!filePath) return null;

  const fileRaw = fs.readFileSync(filePath, "utf-8");
  const parsed = matter(fileRaw);
  const image = parsed.content.match(/!\[[^\]]*]\(([^)]+)\)/)?.[1] ?? parsed.data.image;

  return {
    filePath,
    raw: fileRaw,
    content: parsed.content,
    data: parsed.data,
    image,
  };
}

export function localizedAlternates(pathname: string) {
  const clean = pathname ? (pathname.startsWith("/") ? pathname : `/${pathname}`) : "";
  const suffix = clean.endsWith("/") ? clean : `${clean}/`;
  return {
    en: absoluteUrl(`/en${suffix}`),
    zh: absoluteUrl(`/zh${suffix}`),
    "x-default": absoluteUrl(`/en${suffix}`),
  };
}

export function buildPageMetadata({
  lang,
  pathname = "",
  title,
  description,
  type = "website",
  image,
  publishedTime,
}: {
  lang: Lang;
  pathname?: string;
  title: string;
  description: string;
  type?: "website" | "article";
  image?: string;
  publishedTime?: string;
}): Metadata {
  const cleanPath = pathname ? (pathname.startsWith("/") ? pathname : `/${pathname}`) : "";
  const trailingPath = cleanPath.endsWith("/") ? cleanPath : `${cleanPath}/`;
  const url = absoluteUrl(`/${lang}${trailingPath}`);
  const resolvedImage = image
    ? image.startsWith('http')
      ? image
      : absoluteUrl(image)
    : absoluteUrl('/logo.png');
  const images = [{ url: resolvedImage, width: 1200, height: 630, alt: title }];

  // 🎯 Bing & Google SEO 长度优化：确保 Title 在 45~65 字符，避免“标题太短”
  let optimizedTitle = title.trim();
  const siteSuffix = lang === "zh" ? "FitKit 科学健身工具与训练指南" : "FitKit Fitness Tools & Guides";
  if (!optimizedTitle.includes("FitKit")) {
    optimizedTitle = `${optimizedTitle} | ${siteSuffix}`;
  }

  // 🎯 Bing & Google SEO 长度优化：确保 Meta Description 在 120~160 字符，消除“描述过短”警告
  let optimizedDescription = description.trim();
  if (optimizedDescription.length < 110) {
    const defaultContext =
      lang === "zh"
        ? "获取 FitKit 免费科学健身计算器、精准三大营养素配比、体脂率测算与循证运动教学指南。"
        : "Discover FitKit for free science-backed fitness calculators, macronutrient tracking, body composition tools, and expert exercise guides.";
    optimizedDescription = optimizedDescription
      ? `${optimizedDescription} ${defaultContext}`
      : defaultContext;
  }

  return {
    title: optimizedTitle,
    description: optimizedDescription,
    keywords: getHomeSeo(lang).keywords,
    alternates: {
      canonical: url,
      languages: localizedAlternates(pathname),
    },
    openGraph: {
      title: optimizedTitle,
      description: optimizedDescription,
      url,
      siteName: SITE_NAME,
      locale: lang === "zh" ? "zh_CN" : "en_US",
      type,
      images,
      ...(type === "article" && publishedTime ? { publishedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: optimizedTitle,
      description: optimizedDescription,
      images: [resolvedImage],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
  };
}
