import "./styles.css";
import * as THREE from "three";
import { gsap } from "gsap";
import { Flip } from "gsap/Flip";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Cpu,
  Grid3X3,
  Maximize2,
  Play,
  ScanLine,
  Sparkles,
  Terminal,
  X,
  ZoomIn,
  ZoomOut,
  createIcons
} from "lucide";
import { assetVariants, videoVariants } from "./data/asset-variants.generated.js";
import { generatedAt, mediaSource, summary, works } from "./data/works.generated.js";

gsap.registerPlugin(Flip, ScrollTrigger);

const app = document.querySelector("#app");
const useOptimizedMediaRuntime = false;

const categories = {
  all: {
    label: "ALL_ARCHIVES",
    title: "WORKS INDEX",
    deck: "A precision collision between commercial planning, material rendering, and AI visual systems."
  },
  "creative-visuals": {
    label: "CREATIVE VISUALS",
    title: "MATERIAL MICRO LAB",
    deck: "Physical light, texture pressure, rim highlights, caustics, and product surface discipline."
  },
  "ai-dynamic": {
    label: "AI DYNAMIC VISUALS",
    title: "LATENT MOTION LAB",
    deck: "Prompt, depth, Canny structure, seed control, and generated motion logic exposed as a terminal layer."
  },
  "work-projects": {
    label: "WORK PROJECTS",
    title: "CAMPAIGN DOSSIERS",
    deck: "Full-case commercial visual planning, category storytelling, and storyboard-grade asset rhythm."
  }
};

const categoryOrder = ["creative-visuals", "ai-dynamic", "work-projects"];
const categoryArchiveTargets = {
  "creative-visuals": "#creative",
  "ai-dynamic": "#ai",
  "work-projects": "#projects"
};
const categoryEntrances = {
  "creative-visuals": {
    label: "创意视觉",
    english: "Creative Visual",
    accent: "#ffb34d",
    title: "Material light discipline",
    deck: "材质、光位、产品表面与商业主视觉的高密度控制。"
  },
  "ai-dynamic": {
    label: "AI动态视觉",
    english: "AI Motion Visual",
    accent: "#4df7ff",
    title: "Latent motion system",
    deck: "把 prompt、结构控制、镜头节奏与动态画面合成进同一套视觉流程。"
  },
  "work-projects": {
    label: "工作项目",
    english: "Work Projects",
    accent: "#dbff4d",
    title: "Campaign dossier",
    deck: "从商品卖点、场景叙事到整套电商项目视觉的落地表达。"
  }
};
const safeWorks = Array.isArray(works) ? works : [];
const contactEmail = "1563633329@qq.com";
const contactPhone = "15167030745";
const contactWechat = "chu-lu-AI";
const contactRedBook = "初路 CHU LU";
const contactRedBookUrl = "https://www.xiaohongshu.com/user/profile/5bdf1566e78e3500015f2900";
const hasCoarsePointer = () => window.matchMedia?.("(hover: none), (pointer: coarse)")?.matches ?? false;
const heroSubtitleStates = [
  { text: "product launches", mode: "commercial" },
  { text: "AI motion", mode: "ai" },
  { text: "wearable devices", mode: "category" },
  { text: "smart home", mode: "commercial" },
  { text: "visual systems", mode: "toolchain" },
  { text: "campaign stories", mode: "category" }
];
const ROBOT_VACUUM_IMAGES = Array.from({ length: 24 }, (_, index) => {
  const frame = String(index + 1).padStart(2, "0");
  return {
    alt: `扫地机器人项目视觉 ${frame}`,
    frame,
    src: `/works/robot-vacuum-detail/robot-${frame}.jpg`
  };
});
const WASHING_MACHINE_IMAGES = Array.from({ length: 58 }, (_, index) => {
  const frame = String(index + 1).padStart(2, "0");
  return {
    alt: `洗衣机场景项目视觉 ${frame}`,
    frame,
    src: `/works/washing-machine-detail/washing-${frame}.jpg`
  };
});
const POWER_BANK_IMAGES = Array.from({ length: 8 }, (_, index) => {
  const frame = String(index + 1).padStart(2, "0");
  return {
    alt: `充电宝场景项目视觉 ${frame}`,
    frame,
    src: `/works/power-bank-detail/power-bank-${frame}.jpg`
  };
});
const BLUETOOTH_SPEAKER_IMAGES = Array.from({ length: 6 }, (_, index) => {
  const frame = String(index + 1).padStart(2, "0");
  return {
    alt: `小音响场景项目视觉 ${frame}`,
    frame,
    src: `/works/bluetooth-speaker-detail/speaker-${frame}.jpg`
  };
});
const OUTDOOR_SPEAKER_IMAGES = Array.from({ length: 6 }, (_, index) => {
  const frame = String(index + 1).padStart(2, "0");
  return {
    alt: `第二款小音响场景项目视觉 ${frame}`,
    frame,
    src: `/works/outdoor-speaker-detail/outdoor-speaker-${frame}.jpg`
  };
});
const FRAGRANCE_DIFFUSER_EXTENSIONS = [
  "jpeg",
  "png",
  "jpeg",
  "jpeg",
  "jpeg",
  "jpg",
  "png",
  "jpeg",
  "jpeg",
  "jpeg",
  "png",
  "jpg",
  "jpg",
  "jpg",
  "jpg",
  "jpg",
  "jpeg",
  "jpeg",
  "jpg",
  "jpeg",
  "png",
  "jpg",
  "png",
  "png"
];
const FRAGRANCE_DIFFUSER_IMAGES = FRAGRANCE_DIFFUSER_EXTENSIONS.map((extension, index) => {
  const frame = String(index + 1).padStart(2, "0");
  return {
    alt: `香薰场景项目视觉 ${frame}`,
    frame,
    src: `/works/fragrance-diffuser-detail/fragrance-diffuser-${frame}.${extension}`,
    thumbSrc: `/works/fragrance-diffuser-detail/thumbs/fragrance-diffuser-thumb-${frame}.jpg`
  };
});
const DJI_GOPRO_IMAGES = Array.from({ length: 7 }, (_, index) => {
  const frame = String(index + 1).padStart(2, "0");
  return {
    alt: `大疆GoPro场景项目视觉 ${frame}`,
    frame,
    src: `/works/dji-gopro-detail/dji-gopro-${frame}.jpg`
  };
});
const DRONE_IMAGE_FITS = [
  "contain", "contain", "cover", "cover", "contain", "cover", "cover", "cover", "contain", "contain",
  "contain", "contain", "contain", "cover", "contain", "contain", "contain", "contain", "contain"
];
const DRONE_IMAGES = Array.from({ length: 19 }, (_, index) => {
  const frame = String(index + 1).padStart(2, "0");
  return {
    alt: `无人机场景项目视觉 ${frame}`,
    fit: DRONE_IMAGE_FITS[index] || "contain",
    frame,
    src: `/works/drone-detail/drone-${frame}.jpg`
  };
});
const EARBUDS_IMAGES = Array.from({ length: 4 }, (_, index) => {
  const frame = String(index + 1).padStart(2, "0");
  return {
    alt: `耳机场景项目视觉 ${frame}`,
    fit: "contain",
    frame,
    src: `/works/earbuds-detail/earbuds-${frame}.jpg`
  };
});
const MAOSHAN_SPEAKER_EXTENSIONS = [
  "png",
  "jpg",
  "jpg",
  "jpg",
  "jpg",
  "jpg",
  "jpg",
  "png",
  "png",
  "png",
  "png",
  "png",
  "png",
  "png"
];
const MAOSHAN_SPEAKER_IMAGES = MAOSHAN_SPEAKER_EXTENSIONS.map((extension, index) => {
  const frame = String(index + 1).padStart(2, "0");
  return {
    alt: `猫山王音响场景项目视觉 ${frame}`,
    fit: "contain",
    frame,
    src: `/works/maoshan-speaker-detail/maoshan-speaker-${frame}.${extension}`
  };
});
const HEATER_IMAGES = Array.from({ length: 17 }, (_, index) => {
  const frame = String(index + 1).padStart(2, "0");
  return {
    alt: `取暖器场景项目视觉 ${frame}`,
    fit: "contain",
    frame,
    src: `/works/heater-detail/heater-${frame}.jpg`
  };
});
const PROJECTOR_IMAGES = Array.from({ length: 5 }, (_, index) => {
  const frame = String(index + 1).padStart(2, "0");
  return {
    alt: `投影仪场景项目视觉 ${frame}`,
    fit: "contain",
    frame,
    src: `/works/projector-detail/projector-${frame}.jpg`
  };
});
const ROBOT_SWEEPER_IMAGE_EXTENSIONS = [
  "jpg",
  "jpg",
  "jpg",
  "png",
  "jpg",
  "jpg",
  "jpg",
  "jpg",
  "jpg",
  "jpg",
  "jpg",
  "jpg",
  "jpg",
  "jpg",
  "jpg",
  "jpg",
  "jpg",
  "jpg",
  "jpg",
  "jpg",
  "jpg"
];
const ROBOT_SWEEPER_IMAGES = ROBOT_SWEEPER_IMAGE_EXTENSIONS.map((extension, index) => {
  const frame = String(index + 1).padStart(2, "0");
  return {
    alt: `扫地机场景项目视觉 ${frame}`,
    fit: "cover",
    frame,
    src: `/works/robot-sweeper-detail/robot-sweeper-${frame}.${extension}`,
    thumbSrc: `/works/robot-sweeper-detail/thumbs/robot-sweeper-thumb-${frame}.jpg`
  };
});
const RENDER_MISC_IMAGE_EXTENSIONS = [
  "jpg",
  "jpg",
  "jpg",
  "jpg",
  "jpg",
  "jpg",
  "jpg",
  "jpg",
  "jpg",
  "jpg",
  "jpg",
  "jpg",
  "jpg",
  "jpg",
  "jpg",
  "jpg"
];
const RENDER_MISC_IMAGES = RENDER_MISC_IMAGE_EXTENSIONS.map((extension, index) => {
  const frame = String(index + 1).padStart(2, "0");
  return {
    alt: `渲染杂图项目视觉 ${frame}`,
    fit: "contain",
    frame,
    src: `/works/render-misc-detail/render-misc-${frame}.${extension}`,
    thumbSrc: `/works/render-misc-detail/thumbs/render-misc-thumb-${frame}.jpg`
  };
});
const PAST_WORKS_IMAGES = Array.from({ length: 21 }, (_, index) => {
  const frame = String(index + 1).padStart(2, "0");
  return {
    alt: `过往作品项目视觉 ${frame}`,
    fit: "cover",
    frame,
    src: `/works/past-works-detail/past-works-${frame}.jpg`,
    thumbSrc: `/works/past-works-detail/thumbs/past-works-thumb-${frame}.jpg`
  };
});
const FRAGRANCE_MOTION_VIDEO_POSTER = {
  alt: "橙色香薰机置于沉木暖光场景中的 AI 动态视觉封面",
  fit: "video",
  frame: "01",
  src: "/works/fragrance-motion-video-card.jpeg",
  videoSrc: "/works/fragrance-motion-video/fragrance-motion-video.mp4"
};
const ROBOT_VACUUM_MOTION_VIDEO_POSTER = {
  alt: "扫地机器人在床下清扫灰尘的 AI 动态视觉封面",
  fit: "video",
  frame: "01",
  src: "/works/robot-vacuum-motion-video-card.png",
  videoSrc: "/works/robot-vacuum-motion-video/robot-vacuum-motion-video.mp4"
};
const SPECIAL_DETAIL_PROJECTS = {
  "fragrance-motion-video": {
    id: "fragrance-motion-video",
    navLabel: "香薰视频详情导航",
    browserLabel: "香薰视频项目播放器",
    flipId: "fragrance-motion-video-hero",
    aboutId: "fragranceMotionVideoAbout",
    aboutLabel: "香薰视频项目介绍",
    mediaType: "video",
    stageFit: "video",
    videoSrc: "/works/fragrance-motion-video/fragrance-motion-video.mp4",
    images: [FRAGRANCE_MOTION_VIDEO_POSTER],
    about: {
      cardTitle: "Fragrance Motion Visual",
      cardBody: "AI motion visual study built around amber product glow, driftwood staging, warm scent atmosphere and short-form social video rhythm.",
      kicker: "About / AI Motion Visual",
      heading: "以琥珀暖光、沉木结构与香氛流动感，建立香薰产品的 AI 动态视觉入口。",
      body: "视频围绕橙色香薰机、透明液仓、暖色光晕和自然沉木场景展开，把“空间香氛、情绪氛围、生活方式短视频”的表达转译成更适合社媒传播的动态商业视觉。",
      focus: "AI Motion Visual",
      logic: "Amber Scent / Short Video Flow"
    }
  },
  "robot-vacuum-motion-video": {
    id: "robot-vacuum-motion-video",
    navLabel: "扫地机器人视频详情导航",
    browserLabel: "扫地机器人视频项目播放器",
    flipId: "robot-vacuum-motion-video-hero",
    aboutId: "robotVacuumMotionVideoAbout",
    aboutLabel: "扫地机器人视频项目介绍",
    mediaType: "video",
    stageFit: "video",
    videoSrc: "/works/robot-vacuum-motion-video/robot-vacuum-motion-video.mp4",
    images: [ROBOT_VACUUM_MOTION_VIDEO_POSTER],
    about: {
      cardTitle: "Robot Vacuum Motion Visual",
      cardBody: "AI motion visual study built around low-height cleaning perspective, dust particles, warm home light and smart pathfinding under furniture.",
      kicker: "About / AI Motion Visual",
      heading: "以床下低机位、灰尘颗粒与路径清扫动线，建立扫地机器人的 AI 动态视觉入口。",
      body: "视频围绕扫地机器人在家具底部穿行、灰尘扬起、侧向光束和家庭空间透视展开，把“自动清洁、深入边角、智能路径”的产品卖点转译成更有现场感的动态商业视觉。",
      focus: "AI Motion Visual",
      logic: "Dust Tracking / Under-Furniture Path"
    }
  },
  "robot-vacuum": {
    id: "robot-vacuum",
    navLabel: "扫地机器人详情导航",
    browserLabel: "扫地机器人项目图片浏览器",
    flipId: "robot-vacuum-hero",
    aboutId: "robotVacuumAbout",
    aboutLabel: "扫地机器人产品介绍",
    images: ROBOT_VACUUM_IMAGES,
    about: {
      cardTitle: "Robot Vacuum System",
      cardBody: "Smart home cleaning visual study built around low-angle product presence, infrared scan language, dust detection and path-planning scenarios.",
      kicker: "About / Product Introduction",
      heading: "以红外扫描、路径规划与家居清洁场景，建立扫地机器人的智能感视觉。",
      body: "画面围绕低机位产品质感、灰尘识别、边角清扫和空间感知展开，将“自动清洁”的功能点转译成更有商业冲击力的科技叙事。",
      focus: "AI Visual Direction",
      logic: "Infrared Scan / Path Mapping"
    }
  },
  "washing-machine": {
    id: "washing-machine",
    navLabel: "洗衣机场景详情导航",
    browserLabel: "洗衣机场景项目图片浏览器",
    flipId: "washing-machine-hero",
    aboutId: "washingMachineAbout",
    aboutLabel: "洗衣机场景产品介绍",
    images: WASHING_MACHINE_IMAGES,
    about: {
      cardTitle: "Washing Machine Visual System",
      cardBody: "A smart laundry campaign study built around metallic product presence, detergent energy, ice-rock impact, clean fabric atmosphere and high-speed commercial composition.",
      kicker: "About / Product Introduction",
      heading: "以金属机身、洁净能量与冰岩爆破场景，建立洗衣机的高端洗护视觉。",
      body: "画面围绕银色机身质感、粉尘爆破、水汽颗粒和黑色岩面展开，把“强效洁净、智能洗护、家居科技”的卖点转译成更具冲击力的商业主视觉。",
      focus: "AI Commercial Visual",
      logic: "Clean Power / Ice Rock Impact"
    }
  },
  "power-bank": {
    id: "power-bank",
    navLabel: "充电宝场景详情导航",
    browserLabel: "充电宝项目图片浏览器",
    flipId: "power-bank-hero",
    aboutId: "powerBankAbout",
    aboutLabel: "充电宝产品介绍",
    stageFit: "contain",
    images: POWER_BANK_IMAGES,
    about: {
      cardTitle: "Power Bank Visual System",
      cardBody: "Portable charging campaign study built around lavender casing, integrated cables, LED display, driftwood staging and soft product light.",
      kicker: "About / Product Introduction",
      heading: "以紫色机身、快充接口与自然枝干场景，建立便携充电宝的轻户外视觉。",
      body: "画面围绕柔和紫色机身、多接口充电线、数显电量和木质场景展开，把“便携快充、随身补能、轻户外生活”的卖点转译成更有温度的 3C 商业主视觉。",
      focus: "AI Product Visual",
      logic: "Portable Charge / Soft Outdoor"
    }
  },
  "bluetooth-speaker": {
    id: "bluetooth-speaker",
    navLabel: "小音响场景详情导航",
    browserLabel: "小音响项目图片浏览器",
    flipId: "bluetooth-speaker-hero",
    aboutId: "bluetoothSpeakerAbout",
    aboutLabel: "小音响产品介绍",
    stageFit: "contain",
    images: BLUETOOTH_SPEAKER_IMAGES,
    about: {
      cardTitle: "Tronsmart Speaker Visual System",
      cardBody: "Portable Bluetooth speaker campaign study built around green fabric texture, rugged outdoor styling, branch staging and soft ambient product light.",
      kicker: "About / Product Introduction",
      heading: "以织物网面、户外枝干与便携声场，建立小音响的轻户外视觉。",
      body: "画面围绕绿色机身、织物网面、按键细节和自然枝干场景展开，把“便携音响、户外音乐、健康生活方式”的卖点转译成更有质感的 3C 商业主视觉。",
      focus: "AI Product Visual",
      logic: "Portable Audio / Outdoor Texture"
    }
  },
  "outdoor-speaker": {
    id: "outdoor-speaker",
    navLabel: "第二款小音响场景详情导航",
    browserLabel: "第二款小音响项目图片浏览器",
    flipId: "outdoor-speaker-hero",
    aboutId: "outdoorSpeakerAbout",
    aboutLabel: "第二款小音响产品介绍",
    stageFit: "contain",
    images: OUTDOOR_SPEAKER_IMAGES,
    about: {
      cardTitle: "Outdoor Speaker Visual System",
      cardBody: "Second portable speaker campaign study built around rounded green product form, sunset outdoor atmosphere, rugged rock staging and compact acoustic lifestyle cues.",
      kicker: "About / Product Introduction",
      heading: "以日落暖光、岩石枝干与圆润机身，建立第二款小音响的户外生活方式视觉。",
      body: "画面围绕绿色圆角机身、网孔声学表面、挂绳细节和岩石植物场景展开，把“便携音乐、户外陪伴、自然生活方式”的卖点转译成更轻快、更具场景感的 3C 商业视觉。",
      focus: "AI Product Visual",
      logic: "Outdoor Audio / Sunset Lifestyle"
    }
  },
  "maoshan-speaker": {
    id: "maoshan-speaker",
    navLabel: "猫山王音响详情导航",
    browserLabel: "猫山王音响项目图片浏览器",
    flipId: "maoshan-speaker-hero",
    aboutId: "maoshanSpeakerAbout",
    aboutLabel: "猫山王音响产品介绍",
    stageFit: "contain",
    images: MAOSHAN_SPEAKER_IMAGES,
    about: {
      cardTitle: "Maoshan Speaker Visual System",
      cardBody: "Outdoor tactical speaker campaign study built around olive-green industrial texture, moss-covered tree bark, dew details and a deep forest product atmosphere.",
      kicker: "About / Product Introduction",
      heading: "以军绿色机能外壳、潮湿苔藓与森林枝干场景，建立猫山王音响的户外硬核声场视觉。",
      body: "画面围绕哑光机身、金属旋钮、黑色格栅、露水颗粒和粗粝树皮展开，把“便携声场、户外陪伴、硬核机能风”的产品卖点转译成更具质感和商业记忆点的 3C 视觉叙事。",
      focus: "AI Product Visual",
      logic: "Tactical Audio / Moss Forest"
    }
  },
  "heater": {
    id: "heater",
    navLabel: "取暖器场景详情导航",
    browserLabel: "取暖器项目图片浏览器",
    flipId: "heater-hero",
    aboutId: "heaterAbout",
    aboutLabel: "取暖器产品介绍",
    stageFit: "contain",
    images: HEATER_IMAGES,
    about: {
      cardTitle: "Heater Visual System",
      cardBody: "Tower heater campaign study built around lava heat glow, vertical grille texture, metallic body contrast and warm energy diffusion.",
      kicker: "About / Product Introduction",
      heading: "以熔岩暖光、塔式机身与热能扩散感，建立取暖器的高温能量视觉。",
      body: "画面围绕黑色塔式机身、橙色发热灯带、岩浆地貌和背光轮廓展开，把“快速升温、暖风覆盖、科技取暖”的卖点转译成更具冲击力的商业主视觉。",
      focus: "AI Product Visual",
      logic: "Lava Heat / Warm Airflow"
    }
  },
  "projector": {
    id: "projector",
    navLabel: "投影仪场景详情导航",
    browserLabel: "投影仪项目图片浏览器",
    flipId: "projector-hero",
    aboutId: "projectorAbout",
    aboutLabel: "投影仪产品介绍",
    stageFit: "contain",
    images: PROJECTOR_IMAGES,
    about: {
      cardTitle: "Projector Visual System",
      cardBody: "Home projector campaign study built around bright living-room daylight, wall-size game projection, compact product presence and immersive entertainment mood.",
      kicker: "About / Product Introduction",
      heading: "以客厅巨幕、游戏画面与轻巧机身，建立投影仪的沉浸式娱乐视觉。",
      body: "画面围绕家庭客厅、墙面大画幅、双人游戏场景和桌面投影仪展开，把“高清巨幕、轻松观影、居家娱乐”的卖点转译成更有生活方式吸引力的商业视觉。",
      focus: "AI Product Visual",
      logic: "Living Room Cinema / Game Projection"
    }
  },
  "robot-sweeper": {
    id: "robot-sweeper",
    navLabel: "扫地机场景详情导航",
    browserLabel: "扫地机项目图片浏览器",
    flipId: "robot-sweeper-hero",
    aboutId: "robotSweeperAbout",
    aboutLabel: "扫地机产品介绍",
    motionMode: "light",
    preloadRadius: 1,
    stageFit: "cover",
    images: ROBOT_SWEEPER_IMAGES,
    about: {
      cardTitle: "Robot Sweeper Visual System",
      cardBody: "Robot sweeper campaign study built around low-angle cleaning perspective, dust particles, carpet texture and under-furniture product performance.",
      kicker: "About / Product Introduction",
      heading: "以低机位清扫、灰尘颗粒与地毯材质，建立扫地机的强效清洁视觉。",
      body: "画面围绕扫地机贴地清扫、毛絮扬起、暖光颗粒和机身侧面细节展开，把“深入清洁、吸力表现、贴边除尘”的功能卖点转译成更有现场感的商业产品视觉。",
      focus: "AI Product Visual",
      logic: "Dust Pickup / Low-Angle Cleaning"
    }
  },
  "render-misc": {
    id: "render-misc",
    navLabel: "渲染杂图详情导航",
    browserLabel: "渲染杂图项目图片浏览器",
    flipId: "render-misc-hero",
    aboutId: "renderMiscAbout",
    aboutLabel: "渲染杂图项目介绍",
    stageFit: "contain",
    images: RENDER_MISC_IMAGES,
    about: {
      cardTitle: "Render Misc Visual System",
      cardBody: "Lifestyle rendering study built around warm bedroom light, family sleep atmosphere, soft product placement and commercial scene variation.",
      kicker: "About / Product Introduction",
      heading: "以卧室暖光、亲子睡眠与生活产品陈列，建立更有情绪温度的场景渲染视觉。",
      body: "这组画面围绕床头暖光、柔和织物、母子睡眠氛围和桌面产品布置展开，把“生活方式、空间情绪、产品陪伴感”的表达转译成可用于电商主图、内容种草和场景延展的商业渲染素材。",
      focus: "AI Lifestyle Visual",
      logic: "Bedroom Mood / Product Atmosphere"
    }
  },
  "past-works": {
    id: "past-works",
    navLabel: "过往作品详情导航",
    browserLabel: "过往作品项目图片浏览器",
    flipId: "past-works-hero",
    aboutId: "pastWorksAbout",
    aboutLabel: "过往作品项目介绍",
    stageFit: "cover",
    images: PAST_WORKS_IMAGES,
    about: {
      cardTitle: "Past Works Visual Archive",
      cardBody: "Commercial archive study built around product selling points, campaign page rhythm, visual hierarchy, layout systems and e-commerce communication assets.",
      kicker: "About / Work Archive",
      heading: "以过往商业视觉项目、卖点图文和页面节奏，呈现电商视觉表达的完整归档。",
      body: "这组作品围绕产品卖点、使用场景、功能利益点和页面传播结构展开，把图文层级、主视觉构图、活动页节奏和内容资产整理成可快速浏览的商业项目档案。",
      focus: "E-commerce Visual Design",
      logic: "Product Campaign / Page System"
    }
  },
  "fragrance-diffuser": {
    id: "fragrance-diffuser",
    navLabel: "香薰场景详情导航",
    browserLabel: "香薰项目图片浏览器",
    flipId: "fragrance-diffuser-hero",
    aboutId: "fragranceDiffuserAbout",
    aboutLabel: "香薰产品介绍",
    stageMode: "immersive",
    stageFit: "contain",
    images: FRAGRANCE_DIFFUSER_IMAGES,
    about: {
      cardTitle: "Fragrance Diffuser Visual System",
      cardBody: "Fragrance diffuser campaign study built around amber glow, leather-like texture, transparent liquid chamber, smoke trails and dark woody atmosphere.",
      kicker: "About / Product Introduction",
      heading: "以琥珀暖光、烟雾流线与木质场景，建立香薰产品的沉浸式氛围视觉。",
      body: "画面围绕橙色机身、透明香氛仓、发光液体、烟雾曲线和沉木材质展开，把“空间香氛、情绪放松、精致生活方式”的卖点转译成更有温度和质感的商业主视觉。",
      focus: "AI Lifestyle Visual",
      logic: "Amber Glow / Smoke Atmosphere"
    }
  },
  "dji-gopro": {
    id: "dji-gopro",
    navLabel: "大疆GoPro场景详情导航",
    browserLabel: "大疆GoPro项目图片浏览器",
    flipId: "dji-gopro-hero",
    aboutId: "djiGoproAbout",
    aboutLabel: "大疆GoPro产品介绍",
    stageFit: "contain",
    images: DJI_GOPRO_IMAGES,
    about: {
      cardTitle: "DJI GoPro Visual System",
      cardBody: "Action camera campaign study built around suspended product presence, red rock canyon lighting, lens detail and high-mobility outdoor shooting scenarios.",
      kicker: "About / Product Introduction",
      heading: "以峡谷岩层、悬浮机身与镜头科技感，建立运动影像设备的户外视觉。",
      body: "画面围绕黑色机身、镜头模块、岩石夹缝和红色环境光展开，把“便携拍摄、稳定运动、户外探索”的产品卖点转译成更具冲击力的 3C 商业主视觉。",
      focus: "AI Product Visual",
      logic: "Action Camera / Canyon Motion"
    }
  },
  "earbuds": {
    id: "earbuds",
    navLabel: "耳机场景详情导航",
    browserLabel: "耳机项目图片浏览器",
    flipId: "earbuds-hero",
    aboutId: "earbudsAbout",
    aboutLabel: "耳机场景产品介绍",
    stageFit: "contain",
    images: EARBUDS_IMAGES,
    about: {
      cardTitle: "Earbuds Lifestyle Visual System",
      cardBody: "Wireless earbuds campaign study built around portrait lifestyle lighting, commuting mood, wearable detail and premium acoustic product presence.",
      kicker: "About / Product Introduction",
      heading: "以通勤人像、佩戴细节与暖色环境光，建立耳机的轻商务生活方式视觉。",
      body: "画面围绕耳机佩戴状态、人物侧脸、城市氛围和自然浅景深展开，把“轻便佩戴、沉浸声场、日常通勤”的产品卖点转译成更具生活温度的 3C 商业视觉。",
      focus: "AI Lifestyle Visual",
      logic: "Wearable Audio / Commute Mood"
    }
  },
  "drone": {
    id: "drone",
    navLabel: "无人机场景详情导航",
    browserLabel: "无人机项目图片浏览器",
    flipId: "drone-hero",
    aboutId: "droneAbout",
    aboutLabel: "无人机产品介绍",
    stageFit: "contain",
    images: DRONE_IMAGES,
    about: {
      cardTitle: "Drone Visual System",
      cardBody: "Drone campaign study built around low-key product lighting, gimbal lens detail, rugged body texture and premium aerial imaging scenarios.",
      kicker: "About / Product Introduction",
      heading: "以云台镜头、机身质感与低光科技感，建立无人机的高端空中影像视觉。",
      body: "画面围绕镜头模组、云台结构、哑光机身和低调黑场光影展开，把“稳定拍摄、空中视角、专业影像”的产品卖点转译成更具精密感的 3C 商业主视觉。",
      focus: "AI Product Visual",
      logic: "Gimbal Lens / Aerial Imaging"
    }
  }
};
const specialDetailPreloadCache = new Map();
let activeFilter = "all";
let detailTimer = null;
let robotDetailCleanup = null;
let cosmosCleanup = null;

const byCategory = (category) =>
  category === "all" ? safeWorks : safeWorks.filter((work) => work.category === category);

const countFor = (category) => byCategory(category).length;

function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function getImageVariant(src) {
  if (!useOptimizedMediaRuntime) return null;
  return assetVariants?.[src] || null;
}

function optimizedImageSrc(src) {
  return getImageVariant(src)?.fallback || src;
}

function optimizedVideoSrc(src) {
  if (!useOptimizedMediaRuntime) return src;
  return videoVariants?.[src] || src;
}

function responsiveImageAttrs(src, options = {}) {
  const variant = getImageVariant(src);
  const attrs = [
    `src="${esc(variant?.fallback || src)}"`,
    `alt="${esc(options.alt || "")}"`
  ];

  if (variant?.jpgSrcset) attrs.push(`srcset="${esc(variant.jpgSrcset)}"`);
  attrs.push(`sizes="${esc(options.sizes || "100vw")}"`);
  attrs.push(`loading="${esc(options.loading || "lazy")}"`);
  attrs.push(`decoding="${esc(options.decoding || "async")}"`);
  if (options.className) attrs.push(`class="${esc(options.className)}"`);
  if (options.fetchpriority) attrs.push(`fetchpriority="${esc(options.fetchpriority)}"`);
  if (options.draggable !== undefined) attrs.push(`draggable="${options.draggable ? "true" : "false"}"`);
  if (options.style) attrs.push(`style="${esc(options.style)}"`);
  if (options.attrs) attrs.push(options.attrs);
  return attrs.join(" ");
}

function imageMarkup(src, alt = "", options = {}) {
  return `<img ${responsiveImageAttrs(src, { ...options, alt })}>`;
}

function preloadSpecialProjectImages(project, centerIndex = 0, radius = 2) {
  const images = project?.images || [];
  if (!images.length) return;
  const wrapIndex = (index) => (index + images.length) % images.length;
  const preloadOffsets = [0];

  for (let offset = 1; offset <= radius; offset += 1) {
    preloadOffsets.push(offset, -offset);
  }

  const runPreload = () => {
    preloadOffsets.forEach((offset) => {
      const image = images[wrapIndex(centerIndex + offset)];
      if (!image || specialDetailPreloadCache.has(image.src)) return;
      const preload = new Image();
      preload.decoding = "async";
      preload.src = optimizedImageSrc(image.src);
      specialDetailPreloadCache.set(image.src, preload);
    });
  };

  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(runPreload, { timeout: 900 });
  } else {
    window.setTimeout(runPreload, 120);
  }
}

function preloadRobotVacuumImages() {
  preloadSpecialProjectImages(SPECIAL_DETAIL_PROJECTS["robot-vacuum"]);
}

function pickFeatured(category, limit = 12) {
  const pool = byCategory(category);
  const landscapes = pool.filter((work) => work.orientation !== "portrait");
  const portraits = pool.filter((work) => work.orientation === "portrait");
  const mixed = [];

  for (let index = 0; index < limit; index += 1) {
    const next = index % 3 === 1 ? portraits.shift() : landscapes.shift();
    mixed.push(next || pool[index % Math.max(pool.length, 1)]);
  }

  return mixed.filter(Boolean).slice(0, limit);
}

function renderCountBadges() {
  return categoryOrder
    .map(
      (category) => `
        <div class="metric">
          <span>${esc(categories[category].label)}</span>
          <strong>${countFor(category).toString().padStart(2, "0")}</strong>
        </div>
      `
    )
    .join("");
}

function renderCategoryConsole() {
  return `
    <div class="console-panel" aria-label="作品分类控制台">
      <div class="console-head">
        <span>FILTER_CONSOLE</span>
        <i data-lucide="cpu"></i>
      </div>
      <button class="filter-button is-active" type="button" data-filter="all">
        <span>ALL SYSTEMS</span>
        <strong>${safeWorks.length}</strong>
      </button>
      ${categoryOrder
        .map(
          (category) => `
            <button class="filter-button" type="button" data-filter="${category}">
              <span>${esc(categories[category].label)}</span>
              <strong>${countFor(category)}</strong>
            </button>
          `
        )
        .join("")}
    </div>
  `;
}

function renderIndexCards(category) {
  return pickFeatured(category, 10)
    .map(
      (work, index) => `
        <button
          class="index-card ${index === 0 ? "is-prime" : ""}"
          type="button"
          data-open-work="${esc(work.id)}"
          data-category="${esc(work.category)}"
          style="--delay:${index * 0.04}s"
        >
          ${imageMarkup(work.thumb, work.title, { sizes: "(max-width: 760px) 58vw, 22vw" })}
          <span class="index-card-meta">${esc(work.meta.renderer)} / ${esc(work.orientation)}</span>
          <strong>${esc(work.title)}</strong>
        </button>
      `
    )
    .join("");
}

function pickReferenceWorks(category, preferredIds = [], limit = 4) {
  const pool = byCategory(category);
  const picked = [];

  preferredIds.forEach((id) => {
    const work = pool.find((item) => item.id === id);
    if (work && !picked.some((item) => item.id === work.id)) picked.push(work);
  });

  pickFeatured(category, Math.max(12, limit + 4)).forEach((work) => {
    if (picked.length < limit && work && !picked.some((item) => item.id === work.id)) picked.push(work);
  });

  pool.forEach((work) => {
    if (picked.length < limit && work && !picked.some((item) => item.id === work.id)) picked.push(work);
  });

  return picked.slice(0, limit);
}

function referenceTitleFor(section, work, index) {
  const fallback = section.cardNames?.[index] || work.title || `Archive ${index + 1}`;

  if (section.kind === "projects") {
    const projectName = work.project || fallback;
    return section.cardNames?.[index] || projectName.replace(" Campaign", "");
  }

  return fallback;
}

function renderKineticTitleSpans(title) {
  const lines = Array.isArray(title) ? title : [title];
  return lines.map((line) => `<span>${esc(line)}</span>`).join("");
}

function renderReferenceArchiveSection(section) {
  const referenceCount = section.referenceCount || 4;
  const works = pickReferenceWorks(section.category, section.preferredIds, referenceCount);
  const featured = works[0] || byCategory(section.category)[0] || safeWorks[0];
  const referenceHero = section.hero
    ? safeWorks.find((item) => item.id === section.hero.workId) || featured
    : null;
  const referenceHeroIndex = referenceHero
    ? works.findIndex((work) => work.id === referenceHero.id)
    : -1;
  const referenceHeroTitle =
    section.hero?.title ||
    (referenceHero && referenceTitleFor(section, referenceHero, referenceHeroIndex >= 0 ? referenceHeroIndex : 0));
  const referenceHeroCaption =
    section.hero?.caption ||
    (referenceHero &&
      (section.captionLines?.[referenceHeroIndex >= 0 ? referenceHeroIndex : 0] ||
      referenceHero.meta?.renderer ||
      referenceHero.project ||
      section.categoryLabel));
  const referenceHeroImage = section.hero?.imageSrc || referenceHero?.thumb;
  const referenceHeroAlt = section.hero?.imageAlt || referenceHero?.title || referenceHeroTitle || section.title;
  const referenceHeroSpecialDetail = section.hero?.specialDetail;
  const referenceHeroWorkId =
    section.hero && Object.hasOwn(section.hero, "openWorkId") ? section.hero.openWorkId : referenceHero?.id;
  const featureWork = section.feature?.workId ? safeWorks.find((item) => item.id === section.feature.workId) : featured;
  const featureImage = section.feature?.imageSrc || featureWork?.thumb || featured?.thumb;
  const featureAlt = section.feature?.imageAlt || featureWork?.title || section.feature?.title || section.title;
  const featureSpecialDetail = section.feature?.specialDetail;
  const featureWorkId =
    section.feature && Object.hasOwn(section.feature, "openWorkId") ? section.feature.openWorkId : featureWork?.id;

  return `
    <section class="reference-section reference-section-${section.kind}" id="${section.id}" data-reference-section="${section.kind}" data-reference-count="${referenceCount}">
      <div class="reference-inner">
        <div class="reference-head">
          <div>
            <p class="eyebrow reference-kicker">${esc(section.kicker)}</p>
            <h2 class="reference-title resume-kinetic-title global-kinetic-title" data-resume-title>${renderKineticTitleSpans(section.title)}</h2>
          </div>
          <p>${esc(section.deck)}</p>
        </div>
        ${
          referenceHeroImage
            ? `
              <div class="reference-hero">
                ${
                  referenceHeroSpecialDetail
                    ? `
                      <button class="reference-hero-card" type="button" data-open-special-detail="${esc(referenceHeroSpecialDetail)}" aria-label="${esc(`Open ${referenceHeroTitle}`)}">
                        ${imageMarkup(referenceHeroImage, referenceHeroAlt, { sizes: "(max-width: 760px) 92vw, 76vw" })}
                      </button>
                    `
                    : referenceHeroWorkId
                    ? `
                      <button class="reference-hero-card" type="button" data-open-work="${esc(referenceHeroWorkId)}" aria-label="${esc(`Open ${referenceHeroTitle}`)}">
                        ${imageMarkup(referenceHeroImage, referenceHeroAlt, { sizes: "(max-width: 760px) 92vw, 76vw" })}
                      </button>
                    `
                    : `
                      <div class="reference-hero-card reference-hero-static" role="img" aria-label="${esc(referenceHeroAlt)}">
                        ${imageMarkup(referenceHeroImage, referenceHeroAlt, { sizes: "(max-width: 760px) 92vw, 76vw" })}
                      </div>
                    `
                }
                <div class="reference-hero-caption">
                  <strong>${esc(referenceHeroTitle)}</strong>
                  <span>${esc(referenceHeroCaption)}</span>
                </div>
              </div>
            `
            : ""
        }
        <div class="reference-grid">
          ${works
            .map((work, index) => {
              const cardSpecialDetail = section.specialCards?.[index];
              const cardTitle = referenceTitleFor(section, work, index);
              const cardImage = cardSpecialDetail?.imageSrc || work.thumb;
              const cardAlt = cardSpecialDetail?.imageAlt || work.title;

              return `
                <article class="reference-project" style="--card-index:${index};">
                  ${
                    cardSpecialDetail
                      ? `
                        <button class="reference-card" type="button" data-open-special-detail="${esc(cardSpecialDetail.specialDetail)}" aria-label="${esc(`Open ${cardTitle}`)}">
                          ${imageMarkup(cardImage, cardAlt, { sizes: "(max-width: 760px) 86vw, 28vw", style: cardSpecialDetail?.imagePosition ? `object-position:${cardSpecialDetail.imagePosition}` : "" })}
                          ${
                            cardSpecialDetail.playIcon
                              ? `
                                <span class="reference-play-badge" aria-hidden="true">
                                  <i data-lucide="play"></i>
                                </span>
                              `
                              : ""
                          }
                        </button>
                      `
                      : `
                        <button class="reference-card" type="button" data-open-work="${esc(work.id)}" aria-label="${esc(`Open ${cardTitle}`)}">
                          ${imageMarkup(cardImage, cardAlt, { sizes: "(max-width: 760px) 86vw, 28vw" })}
                        </button>
                      `
                  }
                  <div class="reference-caption">
                    <strong>${esc(cardTitle)}</strong>
                    <span>${esc(section.captionLines?.[index] || work.meta?.renderer || work.project || section.categoryLabel)}</span>
                  </div>
                </article>
              `;
            })
            .join("")}
        </div>
        ${
          section.feature && featureImage
            ? `
              <div class="reference-feature">
                <div class="reference-feature-bar">
                  <span>JJJ 视觉系统</span>
                  <span>${esc(section.feature.label)}</span>
                  <span>商业视觉项目精选</span>
                </div>
                ${
                  featureSpecialDetail
                    ? `
                      <button class="reference-feature-card" type="button" data-open-special-detail="${esc(featureSpecialDetail)}" aria-label="${esc(`Open ${section.feature.title || featureAlt}`)}">
                        ${imageMarkup(featureImage, featureAlt, { sizes: "(max-width: 760px) 92vw, 72vw" })}
                      </button>
                    `
                    : featureWorkId
                    ? `
                      <button class="reference-feature-card" type="button" data-open-work="${esc(featureWorkId)}" aria-label="${esc(`Open ${section.feature.title || featureAlt}`)}">
                        ${imageMarkup(featureImage, featureAlt, { sizes: "(max-width: 760px) 92vw, 72vw" })}
                      </button>
                    `
                    : `
                      <div class="reference-feature-card reference-feature-static" role="img" aria-label="${esc(featureAlt)}">
                        ${imageMarkup(featureImage, featureAlt, { sizes: "(max-width: 760px) 92vw, 72vw" })}
                      </div>
                    `
                }
              </div>
            `
            : ""
        }
      </div>
    </section>
  `;
}

function renderCreativeArchive() {
  return renderReferenceArchiveSection({
    id: "creative",
    kind: "creative",
    category: "creative-visuals",
    categoryLabel: "Creative Visual",
    kicker: "{ 创意视觉 }",
    title: "Creative Visual",
    deck: "以材质、光线、产品表面和商业主视觉为核心，筛选更适合作为作品入口的高质感画面。",
    referenceCount: 9,
    hero: {
      workId: "w0010",
      imageSrc: "/works/robot-vacuum-creative-hero.jpg",
      imageAlt: "扫地机器人在沙发下方开启红色扫描光束",
      title: "扫地机器人",
      caption: "红外扫描 / 家居清洁路径",
      specialDetail: "robot-vacuum",
      openWorkId: null
    },
    specialCards: {
      0: {
        specialDetail: "washing-machine",
        imageSrc: "/works/washing-machine-creative-card.jpg",
        imageAlt: "银色洗衣机在冰岩爆破粉尘中的商业视觉"
      },
      1: {
        specialDetail: "power-bank",
        imageSrc: "/works/power-bank-creative-card.jpg",
        imageAlt: "紫色充电宝放置在枝干上的产品视觉"
      },
      2: {
        specialDetail: "bluetooth-speaker",
        imageSrc: "/works/bluetooth-speaker-creative-card.jpg",
        imageAlt: "绿色 Tronsmart 小音响放置在枝干上的产品视觉"
      },
      3: {
        specialDetail: "dji-gopro",
        imageSrc: "/works/dji-gopro-creative-card.jpg",
        imageAlt: "大疆GoPro运动相机悬浮在红色岩层峡谷中的产品视觉"
      },
      4: {
        specialDetail: "drone",
        imageSrc: "/works/drone-creative-card.jpg",
        imageAlt: "无人机云台镜头在低光黑场中的产品特写"
      },
      5: {
        specialDetail: "earbuds",
        imageSrc: "/works/earbuds-creative-card.jpg",
        imageAlt: "男模佩戴无线耳机的通勤生活方式视觉",
        imagePosition: "58% 34%"
      },
      6: {
        specialDetail: "outdoor-speaker",
        imageSrc: "/works/outdoor-speaker-creative-card.jpg",
        imageAlt: "第二款绿色小音响放置在户外岩石植物场景中的产品视觉",
        imagePosition: "50% 54%"
      },
      7: {
        specialDetail: "fragrance-diffuser",
        imageSrc: "/works/fragrance-diffuser-creative-card.jpeg",
        imageAlt: "橙色香薰机置于沉木与烟雾中的暖光场景视觉",
        imagePosition: "50% 50%"
      },
      8: {
        specialDetail: "maoshan-speaker",
        imageSrc: "/works/maoshan-speaker-creative-card.png",
        imageAlt: "军绿色猫山王音响放置在森林苔藓枝干上的户外产品视觉",
        imagePosition: "50% 48%"
      }
    },
    preferredIds: ["w0010", "w0024", "w0035", "w0046", "w0011", "w0012", "w0013", "w0014", "w0015"],
    cardNames: [
      "洗衣机场景",
      "充电宝场景",
      "小音响场景",
      "大疆GoPro场景",
      "无人机场景",
      "耳机场景",
      "小音响场景 II",
      "香薰场景",
      "猫山王音响场景"
    ],
    captionLines: [
      "冰岩爆破 / 洁净科技",
      "紫色机身 / 便携快充",
      "枝干场景 / 便携声场",
      "峡谷岩层 / 运动影像",
      "云台镜头 / 空中影像",
      "通勤佩戴 / 声学氛围",
      "户外枝干 / 便携声场",
      "琥珀暖光 / 香氛烟雾",
      "森林苔藓 / 户外声场"
    ]
  });
}

function renderAiArchive() {
  return renderReferenceArchiveSection({
    id: "ai",
    kind: "ai",
    category: "ai-dynamic",
    categoryLabel: "AI Motion Visual",
    kicker: "{ AI 动态视觉 }",
    title: "AI Motion Visual",
    deck: "以香薰氛围短片和扫地机器人清扫场景为入口，将产品卖点、场景情绪与镜头运动压缩成可播放的 AI 动态视觉。",
    referenceCount: 2,
    specialCards: {
      0: {
        specialDetail: "fragrance-motion-video",
        imageSrc: "/works/fragrance-motion-video-card.jpeg",
        imageAlt: "橙色香薰机置于沉木暖光场景中的 AI 动态视觉封面",
        imagePosition: "50% 50%",
        playIcon: true
      },
      1: {
        specialDetail: "robot-vacuum-motion-video",
        imageSrc: "/works/robot-vacuum-motion-video-card.png",
        imageAlt: "扫地机器人在床下清扫灰尘的 AI 动态视觉封面",
        imagePosition: "50% 50%",
        playIcon: true
      }
    },
    preferredIds: ["w0050", "w0054", "w0060", "w0070"],
    cardNames: ["香薰视频场景", "扫地机器人视频场景", "产品动态海报", "循环视觉测试"],
    captionLines: [
      "琥珀暖光 / 香氛动态视觉",
      "床下清扫 / 灰尘路径动态",
      "将静态主视觉转化为短视频式视觉入口。",
      "适配社媒与电商场景的 AI 动态表达。"
    ]
  });
}

function renderProjectArchive() {
  return renderReferenceArchiveSection({
    id: "projects",
    kind: "projects",
    category: "work-projects",
    categoryLabel: "Work Projects",
    kicker: "{ 工作项目 }",
    title: "Work Projects",
    deck: "从产品卖点、使用场景、页面节奏到完整电商落地，提炼为可快速进入的商业项目入口。",
    specialCards: {
      0: {
        specialDetail: "heater",
        imageSrc: "/works/heater-project-card.jpg",
        imageAlt: "黑色塔式取暖器置于熔岩暖光场景中的产品视觉",
        imagePosition: "50% 54%"
      },
      1: {
        specialDetail: "projector",
        imageSrc: "/works/projector-project-card.jpg",
        imageAlt: "客厅中投影仪投射游戏巨幕的家庭娱乐场景视觉",
        imagePosition: "50% 58%"
      },
      2: {
        specialDetail: "robot-sweeper",
        imageSrc: "/works/robot-sweeper-project-card.jpg",
        imageAlt: "扫地机贴近地毯边缘清扫灰尘颗粒的产品视觉",
        imagePosition: "46% 50%"
      },
      3: {
        specialDetail: "render-misc",
        imageSrc: "/works/render-misc-project-card.jpg",
        imageAlt: "卧室暖光下亲子睡眠与桌面产品陈列的生活方式渲染视觉",
        imagePosition: "50% 50%"
      }
    },
    preferredIds: ["w0078", "w0104", "w0132", "w0161"],
    cardNames: ["取暖器场景", "投影仪场景", "扫地机场景", "渲染杂图"],
    captionLines: [
      "熔岩暖光 / 暖风科技",
      "客厅巨幕 / 沉浸娱乐",
      "床沿清扫 / 灰尘颗粒",
      "生活渲染 / 氛围杂图"
    ],
    feature: {
      label: "以往作品",
      title: "以往作品",
      specialDetail: "past-works",
      imageSrc: "/works/past-works-project-card.jpg",
      imageAlt: "婴童床垫以往电商视觉作品入口",
      openWorkId: null
    }
  });
}

function pickEntranceWorks(category, limit = 3) {
  const pool = byCategory(category);
  const portraits = pool.filter((work) => work.orientation === "portrait");
  const featured = portraits.length ? portraits : pickFeatured(category, limit + 4);
  return featured.slice(0, limit);
}

function pickArrivalGridWorks(limit = 12) {
  const buckets = categoryOrder.map((category) => pickEntranceWorks(category, Math.ceil(limit / categoryOrder.length) + 2));
  const picked = [];

  for (let index = 0; picked.length < limit; index += 1) {
    const bucket = buckets[index % buckets.length];
    const work = bucket[Math.floor(index / buckets.length)];
    if (work && !picked.some((item) => item.id === work.id)) picked.push(work);
    if (index > limit * 4) break;
  }

  return picked.length ? picked.slice(0, limit) : safeWorks.slice(0, limit);
}

function renderArrivalGrid() {
  const secondBgColumns = [
    {
      className: "bg-column-left",
      category: "creative-visuals",
      column: "left",
      src: "/second-bg-columns/left-strip.png",
      x: 1.7,
      y0: -185,
      y1: -185,
      w: 31.73,
      h: 188,
      depth: 0,
      imageDepth: 0,
      scrollX: 0,
      scrollY: 1680,
      scrollStart: 0,
      scrollEnd: 0.96,
      imageScrollX: 0,
      imageScrollY: 180,
      rotate: "0deg",
      opacity0: 0.38,
      opacity1: 0.9,
      objectPosition: "center top",
      blur0: 5.6,
      blur1: 0.75,
      brightness0: 0.32,
      brightness1: 0.9
    },
    {
      className: "bg-column-center",
      category: "ai-dynamic",
      column: "center",
      src: "/second-bg-columns/center-strip.jpg",
      x: 34.13,
      y0: 8.5,
      y1: 8.5,
      w: 31.73,
      h: 188,
      depth: 0,
      imageDepth: 0,
      scrollX: 0,
      scrollY: -1750,
      scrollStart: 0,
      scrollEnd: 0.96,
      imageScrollX: 0,
      imageScrollY: -118,
      rotate: "0deg",
      opacity0: 0.34,
      opacity1: 0.9,
      objectPosition: "center top",
      blur0: 6,
      blur1: 0.82,
      brightness0: 0.28,
      brightness1: 0.88
    },
    {
      className: "bg-column-right",
      category: "work-projects",
      column: "right",
      src: "/second-bg-columns/right-strip.png",
      x: 66.56,
      y0: -210,
      y1: -210,
      w: 31.73,
      h: 188,
      depth: 0,
      imageDepth: 0,
      scrollX: 0,
      scrollY: 1880,
      scrollStart: 0,
      scrollEnd: 0.96,
      imageScrollX: 0,
      imageScrollY: 190,
      rotate: "0deg",
      opacity0: 0.3,
      opacity1: 0.84,
      objectPosition: "center top",
      blur0: 6.2,
      blur1: 0.92,
      brightness0: 0.25,
      brightness1: 0.78
    }
  ];

  return secondBgColumns
    .map((layout, index) => {
      const work = pickEntranceWorks(layout.category, 1)[0] || safeWorks[index] || safeWorks[0];
      const entrance = categoryEntrances[layout.category] || categoryEntrances[categoryOrder[index % categoryOrder.length]];
      const x0 = layout.x0 ?? layout.x;
      const x1 = layout.x1 ?? layout.x;
      const w0 = layout.w0 ?? layout.w;
      const w1 = layout.w1 ?? layout.w;
      const h0 = layout.h0 ?? layout.h;
      const h1 = layout.h1 ?? layout.h;

      return `
        <div
          class="arrival-tile second-bg-card second-bg-strip ${layout.className}"
          aria-hidden="true"
          data-depth-panel
          data-panel-category="${esc(layout.category)}"
          data-arrival-work="${esc(work.id)}"
          style="--panel-accent:${entrance.accent}; --tile-index:${index}; --column:${layout.column}; --x:${x0}; --y:${layout.y0}; --w:${w0}; --h:${h0}; --x0:${x0}; --y0:${layout.y0}; --w0:${w0}; --h0:${h0}; --x1:${x1}; --y1:${layout.y1}; --w1:${w1}; --h1:${h1}; --depth:${layout.depth}; --image-depth:${layout.imageDepth}; --scroll-x:${layout.scrollX}; --scroll-y:${layout.scrollY}; --scroll-start:${layout.scrollStart}; --scroll-end:${layout.scrollEnd}; --image-scroll-x:${layout.imageScrollX}; --image-scroll-y:${layout.imageScrollY}; --rotate:${layout.rotate}; --opacity:${layout.opacity0}; --opacity0:${layout.opacity0}; --opacity1:${layout.opacity1}; --blur0:${layout.blur0}; --blur1:${layout.blur1}; --brightness0:${layout.brightness0}; --brightness1:${layout.brightness1}; --object-position:${layout.objectPosition};"
        >
          <div class="second-bg-float">
            ${imageMarkup(layout.src, work.title, {
              loading: "eager",
              sizes: "(max-width: 760px) 34vw, 16vw",
              attrs: "data-depth-image"
            })}
          </div>
        </div>
      `;
    })
    .join("");
}

function renderCategoryTags() {
  const categoryUi = {
    "creative-visuals": { label: "创意视觉", type: "creative" },
    "ai-dynamic": { label: "AI动态", type: "motion" },
    "work-projects": { label: "工作项目", type: "project" }
  };

  return categoryOrder
    .map((category, index) => {
      const entrance = categoryEntrances[category];
      const work = pickEntranceWorks(category, 1)[0] || safeWorks[index] || safeWorks[0];
      if (!entrance || !work) return "";
      const ui = categoryUi[category] || { label: entrance.label, type: "creative" };

      return `
        <div class="category-parallax category-parallax-${index + 1}">
          <div class="category-float category-float-${index + 1}">
            <button
              class="category-tag category-pill ${ui.type}"
              type="button"
              data-category-tag="${category}"
              data-archive-target="${esc(categoryArchiveTargets[category])}"
              style="--tag-accent:${entrance.accent}; --tag-index:${index};"
            >
              <span>${esc(ui.label)}</span>
            </button>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderWorksPreview() {
  return `
    <section
      class="works-index category-stage"
      id="works"
      data-works-preview
      data-active-category=""
      style="--mx:0; --my:0; --media-opacity:0; --category-opacity:0; --category-y:18px; --category-blur:8px; --category-scale:0.98;"
    >
      <div class="second-bg-media" aria-hidden="true">
        <div class="arrival-grid" aria-label="作品背景入口">
          ${renderArrivalGrid()}
        </div>
        <div class="category-tag-field" aria-label="作品分类入口">
        </div>
      </div>

      <div class="category-entry-layer" aria-label="作品分类入口">
        ${renderCategoryTags()}
      </div>

      <div class="second-fx-layer" aria-hidden="true">
        <div class="second-vignette-overlay"></div>
        <div class="second-dot-overlay"></div>
        <div class="second-scanline-overlay"></div>
        <div class="second-noise-overlay"></div>
      </div>
    </section>
  `;
}

function renderCareerNode(node, index) {
  return `
    <article class="career-node" data-career-node style="--node-index:${index};">
      <button
        class="career-node-toggle"
        type="button"
        aria-expanded="false"
        aria-controls="career-panel-${index}"
      >
        <span class="career-node-id">${String(index + 1).padStart(2, "0")} / ${esc(node.version)}</span>
        <span class="career-node-heading">
          <time>${esc(node.period)}</time>
          <strong>${esc(node.title)}</strong>
        </span>
        <span class="career-node-icon" aria-hidden="true"></span>
      </button>
      <div class="career-node-panel" id="career-panel-${index}" aria-hidden="true">
        <p>${esc(node.body)}</p>
        <dl class="career-detail-grid">
          ${node.details
            .map(
              ([label, value]) => `
                <div>
                  <dt>${esc(label)}</dt>
                  <dd>${esc(value)}</dd>
                </div>
              `
            )
            .join("")}
        </dl>
      </div>
    </article>
  `;
}

function renderResume() {
  const careerNodes = [
    {
      version: "V4.0",
      period: "2024 - 至今",
      title: "AI 视觉工程师",
      body: "把商业视觉判断转化为可控、可迭代的 AI 影像流程。",
      details: [
        ["角色", "AI 视觉流程设计"],
        ["关键词", "提示词 / 结构控制 / 动态生成"],
        ["产出", "AI KV、分镜与动效参考"]
      ]
    },
    {
      version: "V3.0",
      period: "2020 - 2024",
      title: "商业视觉负责人",
      body: "统筹产品卖点、画面策略和整套活动视觉方向。",
      details: [
        ["角色", "商业视觉统筹"],
        ["关键词", "3C 数码 / 智能硬件 / Campaign"],
        ["产出", "KV、详情页与活动视觉系统"]
      ]
    },
    {
      version: "V2.0",
      period: "2018 - 2020",
      title: "电商视觉策略",
      body: "把产品价值拆成易读的页面节奏与购买理由。",
      details: [
        ["角色", "电商视觉规划"],
        ["关键词", "卖点层级 / 场景叙事 / 转化"],
        ["产出", "详情页、首焦与转化素材"]
      ]
    },
    {
      version: "V1.0",
      period: "2016 - 2018",
      title: "材质与精修体系",
      body: "建立金属、玻璃、塑料等材质的光影与质感标准。",
      details: [
        ["角色", "材质精修"],
        ["关键词", "光影逻辑 / 表面控制 / 质感"],
        ["产出", "产品精修与材质规范"]
      ]
    }
  ];
  const galleryWorkIds = [
    "w0001", "w0084", "w0060", "w0032", "w0021", "w0023",
    "w0062", "w0094", "w0057", "w0115", "w0031", "w0088",
    "w0010", "w0078", "w0132", "w0079", "w0144", "w0113",
    "w0022", "w0098", "w0009", "w0007", "w0067", "w0025",
    "w0043", "w0118", "w0038", "w0058", "w0102", "w0077",
    "w0070", "w0027", "w0152", "w0109", "w0080", "w0069",
    "w0028", "w0156", "w0081", "w0082", "w0014", "w0106",
    "w0126", "w0121", "w0024", "w0019", "w0012", "w0048",
    "w0052", "w0073", "w0083", "w0074", "w0086", "w0112",
    "w0129", "w0125", "w0168", "w0131", "w0127", "w0030"
  ];
  const galleryWorks = galleryWorkIds
    .map((id) => safeWorks.find((work) => work.id === id))
    .filter(Boolean);
  const wallWorks = galleryWorks.length ? galleryWorks : pickFeatured("all", 21);
  const wallColumnCount = 20;
  const wallRows = [0, 1, 2];
  const wallColumns = Array.from({ length: wallColumnCount }, (_, columnIndex) => {
    const columnCards = wallRows
      .map((rowIndex) => {
        const work = wallWorks[(columnIndex * wallRows.length + rowIndex * 7) % wallWorks.length];
        return `
          <article
            class="resume-cylinder-card"
            data-resume-work-card
            data-cylinder-card
            data-cylinder-row="${rowIndex}"
            style="--row-index:${rowIndex};"
          >
            ${imageMarkup(work.thumb, work.title, {
              sizes: "(max-width: 760px) 52vw, 16vw",
              draggable: false
            })}
          </article>
        `;
      })
      .join("");

    return `
      <div
        class="resume-cylinder-column"
        data-resume-cylinder-column
        data-cylinder-index="${columnIndex}"
        data-wall-zone="hidden"
        style="--column-index:${columnIndex};"
      >
        ${columnCards}
      </div>
    `;
  }).join("");

  return `
    <section class="resume-section" id="resume">
      <header class="resume-study-bar">
        <span class="resume-study-mono">THIRD SCREEN / REVISED STRUCTURE</span>
        <span class="resume-study-mono resume-study-hint">PARALLAX BANNER · CAREER INDEX · SLOW WORKS GALLERY</span>
      </header>
      <section class="resume-act resume-act-intro">
        <div class="resume-act-frame">
          <p class="resume-system-label"><span>03</span><b>{ 职业系统 }</b></p>
          <h2 class="resume-intro-title resume-kinetic-title" data-resume-title>
            <span>VISUAL</span>
            <span>SYST<span class="resume-title-accent">E</span>M.</span>
          </h2>
          <div class="resume-intro-copy">
            <p>从材质精修、电商视觉策略到商业视觉统筹，我更关心视觉如何准确表达产品价值，并持续形成可复用的方法。</p>
            <p>如今，这套商业判断继续进入 AI 影像流程：让技术放大创意效率，而不是替代审美与决策。</p>
          </div>
        </div>
        <div class="resume-parallax-window" data-resume-parallax>
          ${imageMarkup("/resume/third-screen-bg.jpg", "金属家电材质特写", {
            className: "resume-parallax-image",
            loading: "eager",
            fetchpriority: "high",
            sizes: "100vw",
            attrs: "data-resume-parallax-image"
          })}
        </div>
      </section>

      <section class="resume-act resume-act-career" id="career-map">
        <div class="resume-act-frame resume-career-frame">
          <h2 class="resume-career-title resume-kinetic-title" data-resume-title>
            <span>CAR<span class="resume-title-accent">E</span>ER MAP</span>
            <span>BUILT IN</span>
            <span>VERSIONS.</span>
          </h2>
          <div class="resume-career-system">
            <header class="resume-career-head">
              <span>04 / CAREER VERSIONS</span>
              <b>2016 - 2026 / 10 YEARS</b>
            </header>
            <div class="career-accordion" aria-label="职业履历系统">
              ${careerNodes.map((node, index) => renderCareerNode(node, index)).join("")}
            </div>
          </div>
        </div>
        <div
          class="resume-works-gallery resume-work-wall-scene resume-cylinder-wall-scene"
          data-resume-work-wall-scene
          data-resume-cylinder-scene
        >
          <div class="resume-works-viewport resume-cylinder-viewport" data-resume-works-viewport data-resume-cylinder-viewport>
            <div class="resume-work-wall resume-cylinder-stage" data-resume-cylinder-stage>
              <div class="resume-works-track resume-cylinder-rotor" data-resume-works-track data-resume-cylinder-rotor>
                ${wallColumns}
              </div>
            </div>
          </div>
        </div>
      </section>
    </section>
  `;
}

function renderPage() {
  app.innerHTML = `
    <div class="site-shell">
      <div class="noise-layer" aria-hidden="true"></div>

      <header class="hero-nav" aria-label="主导航">
        <span class="nav-orbit-mark" aria-hidden="true"></span>
        <a class="hero-brand" href="#home" aria-label="CHU LU Home">
          ${imageMarkup("/brand-logo.jpg", "CHU LU", { loading: "eager", sizes: "48px" })}
          <span>CHU LU</span>
        </a>
        <nav class="hero-menu" aria-label="作品集导航">
          <a href="#home">HOME</a>
          <a href="#resume">CV</a>
          <a href="#creative">WORK</a>
          <a class="nav-talk" href="#contact" data-mobile-label="TALK" data-magnetic aria-label="LET'S TALK">
            <span>LET'S TALK</span>
            <i data-lucide="arrow-up-right"></i>
          </a>
        </nav>
      </header>

      <section class="hero-section" id="home">
        <canvas id="cosmosCanvas" aria-hidden="true"></canvas>
        <div class="cosmos-flight-layer" id="cosmosFlightLayer" aria-hidden="true"></div>
        <div class="hero-scan" aria-hidden="true"></div>
        <div class="hero-core">
          <h1 class="hero-title resume-kinetic-title global-kinetic-title global-kinetic-title-center" data-resume-title>${renderKineticTitleSpans("Visuals that sell.")}</h1>
          <div class="hero-subtitle">
            <span>A commercial visual system for</span>
            <strong class="glitch-line" id="glitchLine" data-text="product launches">product launches</strong>
          </div>
        </div>
        <div class="hero-bottom">
          <div class="tone-switch" aria-label="深色浅色切换">
            <button class="theme-chip is-active" type="button" data-theme-tone="dark">DARK</button>
            <button class="theme-chip" type="button" data-theme-tone="light">LIGHT</button>
          </div>
          <a class="scroll-cue" href="#works">
            <span>SCROLL TO EXPLORE</span>
            <i aria-hidden="true"></i>
          </a>
        </div>
      </section>

      ${renderWorksPreview()}

      ${renderResume()}

      <main class="archives-section" id="archives" aria-label="Selected portfolio entrances">
        ${safeWorks.length ? `${renderCreativeArchive()}${renderAiArchive()}${renderProjectArchive()}` : renderEmptyState()}
      </main>

      <section class="contact-section" id="contact">
        <div class="contact-stage">
          <h2 class="contact-title resume-kinetic-title global-kinetic-title global-kinetic-title-center" data-resume-title>${renderKineticTitleSpans(["Talents & Stage", "Integrated with Might"])}</h2>
          <div class="contact-background-window" data-contact-parallax>
            ${imageMarkup("/contact/washing-machine-bg.jpg", "洗衣机金属材质背景", {
              className: "contact-background-image",
              loading: "eager",
              sizes: "100vw",
              attrs: "data-contact-parallax-image"
            })}
            <div class="contact-info-row" aria-label="联系信息">
              <span class="contact-pill">微信：${contactWechat}</span>
              <a class="contact-pill" href="tel:${contactPhone}" data-magnetic>电话：${contactPhone}</a>
              <a class="contact-pill" href="mailto:${contactEmail}" data-magnetic>邮箱：${contactEmail}</a>
              <a class="contact-pill" href="${contactRedBookUrl}" target="_blank" rel="noopener noreferrer" data-magnetic>小红书：${contactRedBook}</a>
            </div>
          </div>
        </div>
      </section>

      <div class="detail-overlay" id="detailOverlay" aria-hidden="true"></div>
    </div>
  `;
}

function renderEmptyState() {
  return `
    <section class="empty-state">
      <i data-lucide="scan-line"></i>
      <h2>NO_ASSETS_DETECTED</h2>
      <p>运行 npm run assets 后，作品归档会从 F:\\作品墙 自动生成。</p>
    </section>
  `;
}

function refreshIcons() {
  createIcons({
    icons: {
      ArrowLeft,
      ArrowRight,
      ArrowUpRight,
      Cpu,
      Grid3X3,
      Maximize2,
      Play,
      ScanLine,
      Sparkles,
      Terminal,
      X,
      ZoomIn,
      ZoomOut
    }
  });
}

function setupFilters() {
  document.querySelectorAll("[data-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.getAttribute("data-filter") || "all";
      activeFilter = filter;
      document.querySelectorAll("[data-filter]").forEach((item) => item.classList.toggle("is-active", item === button));

      const indexStage = document.querySelector("#indexStage");
      const state = Flip.getState(indexStage.querySelectorAll(".index-card"));
      indexStage.innerHTML = renderIndexCards(filter);
      Flip.from(state, {
        duration: 0.72,
        ease: "power3.inOut",
        stagger: 0.025,
        absolute: true
      });

      document.querySelector("#indexTitle").textContent = categories[filter].title;
      document.querySelector("#indexDeck").textContent = categories[filter].deck;
      document.documentElement.dataset.filter = filter;
      setupOpeners();
    });
  });
}

function setupOpeners() {
  document.querySelectorAll("[data-open-special-detail]").forEach((button) => {
    bindTouchActiveState(button);
    if (button.dataset.boundSpecialOpen === "true") return;
    button.dataset.boundSpecialOpen = "true";
    button.addEventListener("click", () => {
      const type = button.getAttribute("data-open-special-detail");
      if (type) openSpecialDetail(type, button);
    });
  });

  document.querySelectorAll("[data-open-work]").forEach((button) => {
    bindTouchActiveState(button);
    if (button.dataset.boundOpen === "true") return;
    button.dataset.boundOpen = "true";
    button.addEventListener("click", () => {
      const id = button.getAttribute("data-open-work");
      if (id) openDetail(id, button);
    });
  });
}

function setupCategoryArchiveLinks() {
  document.querySelectorAll("[data-archive-target]").forEach((button) => {
    if (button.dataset.boundArchiveLink === "true") return;
    button.dataset.boundArchiveLink = "true";
    button.addEventListener("click", (event) => {
      const targetSelector = button.getAttribute("data-archive-target");
      const target = targetSelector ? document.querySelector(targetSelector) : null;
      if (!target) return;
      event.preventDefault();
      const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const top = target.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  });
}

function setupHeroNavAnchors() {
  document.querySelectorAll('.hero-menu a[href^="#"]').forEach((link) => {
    if (link.dataset.boundHeroAnchor === "true") return;
    link.dataset.boundHeroAnchor = "true";
    link.addEventListener("click", (event) => {
      if (window.innerWidth > 760 && !hasCoarsePointer()) return;
      const hash = link.getAttribute("href");
      const target = hash ? document.getElementById(hash.slice(1)) : null;
      if (!target) return;
      event.preventDefault();
      history.pushState(null, "", hash);
      const top = target.getBoundingClientRect().top + window.scrollY;
      const previousScrollBehavior = document.documentElement.style.scrollBehavior;
      document.documentElement.style.scrollBehavior = "auto";
      window.scrollTo({ top, behavior: "auto" });
      document.documentElement.style.scrollBehavior = previousScrollBehavior;
    });
  });
}

function bindTouchActiveState(element) {
  if (!element || element.dataset.boundTouchActive === "true") return;
  element.dataset.boundTouchActive = "true";

  let resetTimer = null;
  const clear = () => {
    window.clearTimeout(resetTimer);
    resetTimer = null;
    element.classList.remove("is-touch-active");
  };
  const scheduleClear = (delay = 460) => {
    window.clearTimeout(resetTimer);
    resetTimer = window.setTimeout(clear, delay);
  };
  const isTouchLike = (event) => event.pointerType !== "mouse" || hasCoarsePointer();

  element.addEventListener("pointerdown", (event) => {
    if (!isTouchLike(event)) return;
    element.classList.add("is-touch-active");
  });
  element.addEventListener("pointerup", (event) => {
    if (!isTouchLike(event)) return;
    scheduleClear();
  });
  element.addEventListener("pointercancel", clear);
  element.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "touch") return;
    clear();
  });
  element.addEventListener("blur", clear);
}

function setupTouchActiveControls() {
  document.querySelectorAll(".contact-pill").forEach(bindTouchActiveState);
}

function buildMetaRows(work) {
  return [
    ["LIGHTING", work.meta.lighting],
    ["MATERIAL", work.meta.material],
    ["RENDERER", work.meta.renderer],
    ["CAMERA", work.meta.camera],
    ["SOURCE", work.file],
    ["RATIO", `${work.width}x${work.height}`]
  ]
    .map(([label, value]) => `<p><span>${esc(label)}</span><strong>${esc(value)}</strong></p>`)
    .join("");
}

function buildCreativeDetail(work) {
  return `
    <div class="detail-grid creative-detail">
      <section class="detail-visual magnifier" data-magnifier style="--detail-image:url('${esc(optimizedImageSrc(work.src))}')">
        ${imageMarkup(work.src, work.title, {
          className: "detail-main-image",
          loading: "eager",
          sizes: "(max-width: 760px) 94vw, 52vw",
          attrs: `data-flip-id="${esc(work.id)}"`
        })}
      </section>
      <aside class="detail-side">
        <p class="eyebrow">MICRO_LAB / CREATIVE_VISUALS</p>
        <h2>${esc(work.title)}</h2>
        <div class="code-panel">${buildMetaRows(work)}</div>
        <div class="ab-panel" style="--split:50%">
          ${imageMarkup(work.thumb, "", { sizes: "(max-width: 760px) 42vw, 18vw" })}
          <div class="ab-after">${imageMarkup(work.src, "", { sizes: "(max-width: 760px) 42vw, 18vw" })}</div>
          <input type="range" min="0" max="100" value="50" aria-label="A/B 对比滑块" data-ab-slider />
        </div>
      </aside>
    </div>
  `;
}

function buildAiDetail(work) {
  const siblings = byCategory("ai-dynamic").slice(0, 6);
  return `
    <div class="detail-grid ai-detail">
      <section class="detail-video">
        ${imageMarkup(work.src, work.title, {
          className: "detail-main-image",
          loading: "eager",
          sizes: "(max-width: 760px) 94vw, 52vw",
          attrs: `data-flip-id="${esc(work.id)}"`
        })}
        <div class="video-hud">
          <span>LOOP_PLAYBACK</span>
          <i data-lucide="play"></i>
        </div>
      </section>
      <aside class="workflow-log">
        <p class="eyebrow">BACKEND_CONTROL_FLOW</p>
        <h2>${esc(work.title)}</h2>
        <div class="workflow-feed" id="workflowFeed">
          ${[
            ["BASE_IMAGE", work.thumb, "source frame registered as visual anchor"],
            ["CONTROLNET_DEPTH", siblings[1]?.thumb || work.thumb, "depth structure extracted for spatial continuity"],
            ["CANNY_EDGE", siblings[2]?.thumb || work.thumb, "hard contour used to lock product silhouette"],
            ["PROMPT_NODE", siblings[3]?.thumb || work.thumb, work.meta.prompt],
            ["SAMPLER", siblings[4]?.thumb || work.thumb, `${work.meta.sampler} / seed ${work.meta.seed}`]
          ]
            .map(
              ([label, image, copy], index) => `
                <article class="workflow-step ${index === 0 ? "is-active" : ""}">
                  ${imageMarkup(image, "", { sizes: "(max-width: 760px) 24vw, 8vw" })}
                  <div>
                    <span>${esc(label)}</span>
                    <p>${esc(copy)}</p>
                  </div>
                </article>
              `
            )
            .join("")}
        </div>
      </aside>
    </div>
  `;
}

function buildProjectDetail(work) {
  const projectItems = safeWorks.filter((item) => item.project === work.project);
  const hero = projectItems.find((item) => item.orientation !== "portrait") || work;
  return `
    <div class="project-detail">
      <section class="brief-cover">
        ${imageMarkup(hero.src, hero.title, {
          className: "detail-main-image",
          loading: "eager",
          sizes: "(max-width: 760px) 94vw, 58vw",
          attrs: `data-flip-id="${esc(work.id)}"`
        })}
        <div>
          <p class="eyebrow">THE_BRIEF / WORK_PROJECTS</p>
          <h2>${esc(work.project)}</h2>
          <p>背景、痛点、视觉策略与场景节奏被压缩进一条可横向检视的商业广告胶片。</p>
          <div class="code-panel">${buildMetaRows(hero)}</div>
        </div>
      </section>
      <section class="cinematic-scroll" aria-label="${esc(work.project)} 横向叙事流">
        ${projectItems
          .slice(0, 36)
          .map(
            (item, index) => `
              <article class="film-frame">
                ${imageMarkup(item.thumb, item.title, { sizes: "(max-width: 760px) 72vw, 24vw" })}
                <span>${String(index + 1).padStart(2, "0")} / ${index % 3 === 0 ? "PAN RIGHT" : index % 3 === 1 ? "CLOSE UP" : "TRACK IN"}</span>
              </article>
            `
          )
          .join("")}
      </section>
    </div>
  `;
}

function buildSpecialProjectDetail(project) {
  const hero = project.images[0];
  const isVideoProject = project.mediaType === "video";
  const heroVideoSrc = optimizedVideoSrc(project.videoSrc || hero.videoSrc || "");
  const resolveStageFit = (image) => image.fit || project.stageFit || "cover";
  const clusterCenter = 4;
  const clusterCards = Array.from({ length: 9 }, (_, index) => {
    const image = project.images[(index - clusterCenter + project.images.length) % project.images.length];
    const imagePreviewSrc = image.thumbSrc || image.src;
    const cardClass = index === clusterCenter ? "is-primary" : index % 2 === 0 ? "is-high" : "is-low";

    return `
      <figure class="robot-browser-card ${cardClass}" data-robot-card style="--cluster-order:${index};">
        ${imageMarkup(imagePreviewSrc, image.alt, {
          loading: index === clusterCenter ? "eager" : "lazy",
          sizes: "(max-width: 760px) 46vw, 18vw"
        })}
      </figure>
    `;
  }).join("");

  return `
    <article class="robot-browser" data-robot-browser data-special-detail="${esc(project.id)}" data-stage-mode="${esc(project.stageMode || "framed")}" data-stage-fit="${esc(resolveStageFit(hero))}" aria-label="${esc(project.browserLabel)}">
      <section class="robot-browser-stage" aria-live="polite">
        <div class="robot-browser-stage-media" data-robot-zoom-frame style="--robot-zoom-scale:1;">
          ${
            isVideoProject
              ? `
                <video
                  class="robot-browser-stage-image robot-browser-stage-video"
                  data-flip-id="${esc(project.flipId)}"
                  data-robot-stage-image
                  data-robot-stage-video
                  data-robot-index="0"
                  src="${esc(heroVideoSrc)}"
                  poster="${esc(optimizedImageSrc(hero.src))}"
                  aria-label="${esc(hero.alt)}"
                  controls
                  autoplay
                  loop
                  playsinline
                  preload="metadata"
                ></video>
              `
              : `
                ${imageMarkup(hero.src, hero.alt, {
                  className: "robot-browser-stage-image",
                  loading: "eager",
                  fetchpriority: "high",
                  sizes: "(max-width: 760px) 94vw, 74vw",
                  attrs: `data-flip-id="${esc(project.flipId)}" data-robot-stage-image data-robot-index="0"`
                })}
              `
          }
        </div>
        <div class="robot-browser-vignette" aria-hidden="true"></div>
        <div class="robot-browser-counter" data-robot-counter>1—${project.images.length}</div>
        <div class="robot-browser-progress" aria-hidden="true">
          <span data-robot-progress></span>
        </div>

        <div class="robot-browser-zoom-panel" data-robot-zoom-panel aria-hidden="true" aria-label="图片缩放控制">
          <button class="robot-browser-zoom-action" type="button" data-robot-zoom-out aria-label="缩小图片">
            <i data-lucide="zoom-out"></i>
            <span data-robot-zoom-label>缩小</span>
          </button>
          <span class="robot-browser-zoom-level" data-robot-zoom-level>100%</span>
          <button class="robot-browser-zoom-action" type="button" data-robot-zoom-in aria-label="放大图片">
            <i data-lucide="zoom-in"></i>
            <span data-robot-zoom-label>放大</span>
          </button>
        </div>

        <button class="robot-browser-arrow is-prev" type="button" data-robot-control="prev" data-robot-arrow="prev" aria-label="上一张">
          <i data-lucide="arrow-left"></i>
        </button>
        <button class="robot-browser-arrow is-next" type="button" data-robot-control="next" data-robot-arrow="next" aria-label="下一张">
          <i data-lucide="arrow-right"></i>
        </button>

        <div class="robot-browser-cluster" data-robot-cluster aria-hidden="true">
          ${clusterCards}
        </div>

        <nav class="robot-browser-filmstrip" data-robot-filmstrip aria-label="${esc(project.aboutLabel)}缩略图">
          ${project.images.map(
            (image, index) => `
              <button
                class="robot-browser-thumb ${index === 0 ? "is-active" : ""}"
                type="button"
                data-robot-thumb
                data-robot-index="${index}"
                aria-label="查看第 ${index + 1} 张"
                aria-current="${index === 0 ? "true" : "false"}"
              >
                ${imageMarkup(image.thumbSrc || image.src, "", {
                  loading: index === 0 ? "eager" : "lazy",
                  sizes: "(max-width: 760px) 17vw, 5vw"
                })}
              </button>
            `
          ).join("")}
        </nav>

        <section class="robot-browser-about-panel" id="${esc(project.aboutId)}" data-robot-about-panel aria-hidden="true" aria-label="${esc(project.aboutLabel)}">
          <aside class="robot-browser-about-side" aria-label="项目资料">
            <div class="robot-browser-about-card">
              <p>${esc(project.about.cardTitle)}</p>
              <p>${esc(project.about.cardBody)}</p>
            </div>
            <dl class="robot-browser-about-list">
              <div>
                <dt>Focus</dt>
                <dd>${esc(project.about.focus)}</dd>
              </div>
              <div>
                <dt>Logic</dt>
                <dd>${esc(project.about.logic)}</dd>
              </div>
              <div>
                <dt>Frames</dt>
                <dd>${project.images.length} Selected Images</dd>
              </div>
            </dl>
          </aside>
          <div class="robot-browser-about-content" data-robot-about-content>
            <p class="robot-browser-about-kicker">${esc(project.about.kicker)}</p>
            <h2>${esc(project.about.heading)}</h2>
            <p>${esc(project.about.body)}</p>
          </div>
        </section>
      </section>
    </article>
  `;
}

function buildRobotVacuumDetail() {
  return buildSpecialProjectDetail(SPECIAL_DETAIL_PROJECTS["robot-vacuum"]);
}

function buildWashingMachineDetail() {
  return buildSpecialProjectDetail(SPECIAL_DETAIL_PROJECTS["washing-machine"]);
}

function buildPowerBankDetail() {
  return buildSpecialProjectDetail(SPECIAL_DETAIL_PROJECTS["power-bank"]);
}

function openSpecialDetail(type, trigger) {
  const project = SPECIAL_DETAIL_PROJECTS[type];
  if (!project) return;

  const overlay = document.querySelector("#detailOverlay");
  overlay.classList.remove("is-robot-browser");
  preloadSpecialProjectImages(project, 0, 1);
  const sourceImage = trigger?.querySelector("img");
  let flipState = null;

  if (sourceImage) {
    sourceImage.dataset.flipId = project.flipId;
    flipState = Flip.getState(sourceImage);
  }

  overlay.innerHTML = `
    <nav class="robot-browser-top-nav" aria-label="${esc(project.navLabel)}">
      <button class="detail-close robot-browser-nav-link" type="button" data-close-detail>
        <i data-lucide="x"></i>
        <span>Back</span>
      </button>
      <button class="robot-browser-nav-link is-active" type="button" data-robot-work-toggle aria-pressed="true">
        <span>Work</span>
      </button>
      <button class="robot-browser-nav-link" type="button" data-robot-about-toggle aria-pressed="false" aria-controls="${esc(project.aboutId)}">
        <span>About</span>
      </button>
    </nav>
    ${buildSpecialProjectDetail(project)}
  `;
  overlay.classList.add("is-open", "is-robot-browser");
  overlay.setAttribute("aria-hidden", "false");
  overlay.scrollTop = 0;
  document.body.classList.add("detail-open");
  refreshIcons();

  if (flipState) {
    Flip.from(flipState, {
      duration: 0.82,
      ease: "power4.inOut",
      absolute: true,
      onComplete: () => {
        delete sourceImage.dataset.flipId;
      }
    });
  } else {
    gsap.fromTo(overlay, { opacity: 0 }, { opacity: 1, duration: 0.28 });
  }

  setupDetailInteractions(overlay);
  setupRobotVacuumDetailMotion(overlay, project);
}

function openDetail(id, trigger) {
  const work = safeWorks.find((item) => item.id === id);
  if (!work) return;

  const overlay = document.querySelector("#detailOverlay");
  overlay.classList.remove("is-robot-browser");
  const sourceImage = trigger?.querySelector("img");
  let flipState = null;

  if (sourceImage) {
    sourceImage.dataset.flipId = work.id;
    flipState = Flip.getState(sourceImage);
  }

  const body =
    work.category === "creative-visuals"
      ? buildCreativeDetail(work)
      : work.category === "ai-dynamic"
        ? buildAiDetail(work)
        : buildProjectDetail(work);

  overlay.innerHTML = `
    <button class="detail-close" type="button" data-close-detail>
      <i data-lucide="x"></i>
      <span>[ ESC ]</span>
    </button>
    ${body}
  `;
  overlay.classList.add("is-open");
  overlay.setAttribute("aria-hidden", "false");
  document.body.classList.add("detail-open");
  refreshIcons();

  if (flipState) {
    Flip.from(flipState, {
      duration: 0.72,
      ease: "power4.inOut",
      absolute: true,
      onComplete: () => {
        delete sourceImage.dataset.flipId;
      }
    });
  } else {
    gsap.fromTo(overlay, { opacity: 0 }, { opacity: 1, duration: 0.28 });
  }

  setupDetailInteractions(overlay);
}

function closeDetail() {
  const overlay = document.querySelector("#detailOverlay");
  if (!overlay.classList.contains("is-open")) return;
  if (detailTimer) {
    clearInterval(detailTimer);
    detailTimer = null;
  }
  if (robotDetailCleanup) {
    robotDetailCleanup();
    robotDetailCleanup = null;
  }
  overlay.classList.remove("is-open");
  overlay.classList.remove("is-robot-browser");
  overlay.setAttribute("aria-hidden", "true");
  document.body.classList.remove("detail-open");
}

function setupDetailInteractions(overlay) {
  overlay.querySelectorAll("[data-close-detail]").forEach((button) => {
    bindTouchActiveState(button);
    button.addEventListener("click", closeDetail);
  });

  const magnifier = overlay.querySelector("[data-magnifier]");
  if (magnifier) {
    let magnifierPointerId = null;
    const updateMagnifierPosition = (event) => {
      const rect = magnifier.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      magnifier.style.setProperty("--cx", `${x}px`);
      magnifier.style.setProperty("--cy", `${y}px`);
      magnifier.style.setProperty("--mx", `${(x / rect.width) * 100}%`);
      magnifier.style.setProperty("--my", `${(y / rect.height) * 100}%`);
    };
    const stopMagnifying = (event) => {
      if (magnifierPointerId !== null && event.pointerId !== magnifierPointerId) return;
      if (magnifierPointerId !== null && magnifier.hasPointerCapture?.(magnifierPointerId)) {
        magnifier.releasePointerCapture(magnifierPointerId);
      }
      magnifierPointerId = null;
      magnifier.classList.remove("is-magnifying");
    };

    magnifier.addEventListener("pointerdown", (event) => {
      magnifierPointerId = event.pointerId;
      magnifier.classList.add("is-magnifying");
      updateMagnifierPosition(event);
      try {
        magnifier.setPointerCapture?.(magnifierPointerId);
      } catch {
        // Synthetic verification events cannot always be captured.
      }
    });
    magnifier.addEventListener("pointermove", updateMagnifierPosition);
    magnifier.addEventListener("pointerup", stopMagnifying);
    magnifier.addEventListener("pointercancel", stopMagnifying);
    magnifier.addEventListener("pointerleave", (event) => {
      if (event.pointerType !== "touch") stopMagnifying(event);
    });
  }

  const slider = overlay.querySelector("[data-ab-slider]");
  if (slider) {
    slider.addEventListener("input", () => {
      slider.closest(".ab-panel")?.style.setProperty("--split", `${slider.value}%`);
    });
  }

  const workflowSteps = [...overlay.querySelectorAll(".workflow-step")];
  if (workflowSteps.length) {
    let index = 0;
    detailTimer = setInterval(() => {
      workflowSteps.forEach((item, itemIndex) => item.classList.toggle("is-active", itemIndex === index));
      index = (index + 1) % workflowSteps.length;
    }, 1350);
  }

  overlay.addEventListener("wheel", (event) => {
    if (event.deltaY < -40 && overlay.scrollTop < 12) {
      closeDetail();
    }
  });
}

function setupRobotVacuumDetailMotion(overlay, project = SPECIAL_DETAIL_PROJECTS["robot-vacuum"]) {
  if (robotDetailCleanup) {
    robotDetailCleanup();
    robotDetailCleanup = null;
  }

  const detail = overlay.querySelector("[data-robot-browser]");
  const zoomFrame = detail?.querySelector("[data-robot-zoom-frame]");
  const stageImage = detail?.querySelector("[data-robot-stage-image]");
  const counter = detail?.querySelector("[data-robot-counter]");
  const progress = detail?.querySelector("[data-robot-progress]");
  const filmstrip = detail?.querySelector("[data-robot-filmstrip]");
  const cluster = detail?.querySelector("[data-robot-cluster]");
  const zoomPanel = detail?.querySelector("[data-robot-zoom-panel]");
  const zoomInButton = detail?.querySelector("[data-robot-zoom-in]");
  const zoomOutButton = detail?.querySelector("[data-robot-zoom-out]");
  const zoomLevel = detail?.querySelector("[data-robot-zoom-level]");
  const aboutPanel = detail?.querySelector("[data-robot-about-panel]");
  const aboutContent = detail?.querySelector("[data-robot-about-content]");
  const aboutSide = detail?.querySelector(".robot-browser-about-side");
  const aboutToggle = overlay.querySelector("[data-robot-about-toggle]");
  const workToggle = overlay.querySelector("[data-robot-work-toggle]");
  const clusterCards = [...(detail?.querySelectorAll("[data-robot-card]") || [])];
  const thumbs = [...(detail?.querySelectorAll("[data-robot-thumb]") || [])];
  const controls = [...(detail?.querySelectorAll("[data-robot-control]") || [])];
  if (!detail || !zoomFrame || !stageImage || !counter || !progress || !filmstrip || !cluster || !zoomPanel || !aboutPanel || !aboutContent || !clusterCards.length) return;

  [stageImage, zoomInButton, zoomOutButton, aboutToggle, workToggle, ...thumbs, ...controls]
    .filter(Boolean)
    .forEach(bindTouchActiveState);

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const useLightMotion = project.motionMode === "light";
  const cleanupCallbacks = [];
  const images = project.images;
  const wrapIndex = (index) => (index + images.length) % images.length;
  const formatCounter = (index) => `${index + 1}—${images.length}`;
  const resolveStageFit = (image) => image.fit || project.stageFit || "cover";
  const setActiveState = (index) => {
    resetZoom();
    const image = images[index];
    const isVideoStage = stageImage.tagName === "VIDEO";
    const optimizedStageMediaSrc = isVideoStage
      ? optimizedVideoSrc(image.videoSrc || project.videoSrc || image.src)
      : optimizedImageSrc(image.src);
    detail.dataset.stageFit = resolveStageFit(image);
    stageImage.src = optimizedStageMediaSrc;
    if (isVideoStage) {
      stageImage.poster = optimizedImageSrc(image.src);
      stageImage.setAttribute("aria-label", image.alt);
    } else {
      stageImage.alt = image.alt;
    }
    stageImage.dataset.robotIndex = String(index);
    counter.textContent = formatCounter(index);
    progress.style.transform = `scaleX(${(index + 1) / images.length})`;
    preloadSpecialProjectImages(project, index, project.preloadRadius ?? 2);

    thumbs.forEach((thumb, thumbIndex) => {
      const isActive = thumbIndex === index;
      thumb.classList.toggle("is-active", isActive);
      thumb.setAttribute("aria-current", isActive ? "true" : "false");
    });

    thumbs[index]?.scrollIntoView({ block: "nearest", inline: "center", behavior: prefersReducedMotion ? "auto" : "smooth" });
  };
  const fillCluster = (targetIndex) => {
    const center = Math.floor(clusterCards.length / 2);

    clusterCards.forEach((card, cardIndex) => {
      const imageIndex = wrapIndex(targetIndex + cardIndex - center);
      const image = images[imageIndex];
      const img = card.querySelector("img");
      if (!img) return;
      img.src = optimizedImageSrc(image.thumbSrc || image.src);
      img.alt = image.alt;
      card.dataset.robotImageIndex = String(imageIndex);
      card.classList.toggle("is-primary", cardIndex === center);
      card.classList.toggle("is-high", cardIndex !== center && cardIndex % 2 === 0);
      card.classList.toggle("is-low", cardIndex !== center && cardIndex % 2 === 1);
    });
  };

  let currentIndex = 0;
  let isAnimating = false;
  let isAboutOpen = false;
  let wheelReady = true;
  let zoomScale = 1;
  let transition = null;
  let aboutTransition = null;
  const minZoom = 1;
  const maxZoom = 2.6;
  const zoomStep = 0.22;
  const layeredControls = [stageImage, filmstrip, counter, zoomPanel, ...controls];
  const setZoomScale = (nextScale, revealPanel = true) => {
    const clampedScale = Math.min(maxZoom, Math.max(minZoom, Number(nextScale) || minZoom));
    zoomScale = Math.round(clampedScale * 100) / 100;
    zoomFrame.style.setProperty("--robot-zoom-scale", zoomScale.toFixed(2));
    detail.classList.toggle("is-zoomed", zoomScale > minZoom + 0.01);
    detail.classList.toggle("is-zoom-open", revealPanel);
    zoomPanel.setAttribute("aria-hidden", revealPanel ? "false" : "true");
    if (zoomLevel) zoomLevel.textContent = `${Math.round(zoomScale * 100)}%`;
    if (zoomOutButton) zoomOutButton.disabled = zoomScale <= minZoom + 0.01;
    if (zoomInButton) zoomInButton.disabled = zoomScale >= maxZoom - 0.01;
  };
  const resetZoom = () => setZoomScale(1, false);
  const showZoomPanel = () => {
    if (isAnimating || isAboutOpen) return;
    setZoomScale(zoomScale, true);
  };
  const handleStageImageClick = () => showZoomPanel();
  const handleZoomIn = (event) => {
    event.stopPropagation();
    setZoomScale(zoomScale + zoomStep, true);
  };
  const handleZoomOut = (event) => {
    event.stopPropagation();
    setZoomScale(zoomScale - zoomStep, true);
  };
  stageImage.addEventListener("click", handleStageImageClick);
  zoomInButton?.addEventListener("click", handleZoomIn);
  zoomOutButton?.addEventListener("click", handleZoomOut);
  cleanupCallbacks.push(() => stageImage.removeEventListener("click", handleStageImageClick));
  cleanupCallbacks.push(() => zoomInButton?.removeEventListener("click", handleZoomIn));
  cleanupCallbacks.push(() => zoomOutButton?.removeEventListener("click", handleZoomOut));
  setZoomScale(1, false);
  const setAboutState = (nextState) => {
    isAboutOpen = nextState;
    detail.classList.toggle("is-about-open", isAboutOpen);
    aboutPanel.setAttribute("aria-hidden", isAboutOpen ? "false" : "true");
    aboutToggle?.classList.toggle("is-active", isAboutOpen);
    workToggle?.classList.toggle("is-active", !isAboutOpen);
    aboutToggle?.setAttribute("aria-pressed", isAboutOpen ? "true" : "false");
    workToggle?.setAttribute("aria-pressed", isAboutOpen ? "false" : "true");
  };

  if (prefersReducedMotion) {
    const aboutHandler = () => {
      setAboutState(!isAboutOpen);
      aboutPanel.style.opacity = isAboutOpen ? "1" : "0";
      aboutPanel.style.visibility = isAboutOpen ? "visible" : "hidden";
    };
    const workHandler = () => {
      setAboutState(false);
      aboutPanel.style.opacity = "0";
      aboutPanel.style.visibility = "hidden";
    };
    aboutToggle?.addEventListener("click", aboutHandler);
    workToggle?.addEventListener("click", workHandler);
    thumbs.forEach((thumb) => {
      thumb.addEventListener("click", () => {
        currentIndex = Number(thumb.dataset.robotIndex || 0);
        setActiveState(currentIndex);
      });
    });
    controls.forEach((control) => {
      control.addEventListener("click", () => {
        const step = control.getAttribute("data-robot-control") === "prev" ? -1 : 1;
        currentIndex = wrapIndex(currentIndex + step);
        setActiveState(currentIndex);
      });
    });
    robotDetailCleanup = () => {
      cleanupCallbacks.forEach((cleanup) => cleanup());
    };
    return;
  }

  const context = gsap.context(() => {
    gsap.set(cluster, { autoAlpha: 0 });
    gsap.set(clusterCards, { autoAlpha: 0, scale: 0.78, filter: useLightMotion ? "blur(0px)" : "blur(18px)" });
    gsap.set(aboutPanel, { autoAlpha: 0, clipPath: "inset(100% 0 0 0)" });
    gsap.set([aboutContent, aboutSide].filter(Boolean), { opacity: 0, y: 36, filter: useLightMotion ? "blur(0px)" : "blur(18px)" });
    gsap.fromTo(
      stageImage,
      {
        scale: useLightMotion ? 1.015 : 1.06,
        opacity: useLightMotion ? 0.46 : 0.2,
        filter: useLightMotion ? "blur(0px)" : "blur(18px)"
      },
      {
        scale: 1,
        opacity: 1,
        filter: "blur(0px)",
        duration: useLightMotion ? 0.38 : 0.92,
        ease: useLightMotion ? "power2.out" : "power4.out"
      }
    );
    gsap.fromTo(
      [counter, filmstrip, ".robot-browser-arrow"],
      { opacity: 0, y: useLightMotion ? 8 : 18, filter: useLightMotion ? "blur(0px)" : "blur(10px)" },
      {
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
        duration: useLightMotion ? 0.32 : 0.72,
        ease: useLightMotion ? "power2.out" : "power4.out",
        stagger: useLightMotion ? 0.04 : 0.08,
        delay: useLightMotion ? 0.08 : 0.24
      }
    );
  }, detail);

  const openAbout = () => {
    if (isAboutOpen || isAnimating) return;
    resetZoom();
    setAboutState(true);
    aboutTransition?.kill();
    aboutTransition = gsap.timeline({ defaults: { ease: "power4.out" } });
    aboutTransition
      .set(aboutPanel, { autoAlpha: 1 })
      .to(layeredControls, { opacity: 0.14, filter: useLightMotion ? "blur(0px)" : "blur(18px)", duration: useLightMotion ? 0.24 : 0.5, stagger: 0.02 }, 0)
      .fromTo(
        aboutPanel,
        { clipPath: "inset(100% 0 0 0)" },
        { clipPath: "inset(0% 0 0 0)", duration: useLightMotion ? 0.42 : 0.68, ease: "power3.inOut" },
        0.02
      )
      .fromTo(
        aboutContent,
        { opacity: 0, y: useLightMotion ? 24 : 58, filter: useLightMotion ? "blur(0px)" : "blur(20px)" },
        { opacity: 1, y: 0, filter: "blur(0px)", duration: useLightMotion ? 0.48 : 0.86 },
        useLightMotion ? 0.16 : 0.38
      )
      .fromTo(
        aboutSide,
        { opacity: 0, y: useLightMotion ? 18 : 32, filter: useLightMotion ? "blur(0px)" : "blur(16px)" },
        { opacity: 1, y: 0, filter: "blur(0px)", duration: useLightMotion ? 0.4 : 0.68 },
        useLightMotion ? 0.26 : 0.58
      );
  };

  const closeAbout = () => {
    if (!isAboutOpen) return;
    setAboutState(false);
    aboutTransition?.kill();
    aboutTransition = gsap.timeline({
      defaults: { ease: "power3.inOut" },
      onComplete: () => {
        gsap.set(aboutPanel, { autoAlpha: 0, clipPath: "inset(100% 0 0 0)" });
      }
    });
    aboutTransition
      .to(
        [aboutContent, aboutSide].filter(Boolean),
        { opacity: 0, y: useLightMotion ? -12 : -28, filter: useLightMotion ? "blur(0px)" : "blur(16px)", duration: useLightMotion ? 0.22 : 0.36, stagger: 0.05 },
        0
      )
      .to(aboutPanel, { clipPath: "inset(100% 0 0 0)", duration: useLightMotion ? 0.34 : 0.58 }, 0.08)
      .to(layeredControls, { opacity: 1, filter: "blur(0px)", duration: useLightMotion ? 0.28 : 0.52, ease: "power4.out" }, useLightMotion ? 0.16 : 0.28);
  };

  const aboutHandler = () => (isAboutOpen ? closeAbout() : openAbout());
  const workHandler = () => closeAbout();
  aboutToggle?.addEventListener("click", aboutHandler);
  workToggle?.addEventListener("click", workHandler);
  cleanupCallbacks.push(() => aboutToggle?.removeEventListener("click", aboutHandler));
  cleanupCallbacks.push(() => workToggle?.removeEventListener("click", workHandler));

  const goTo = (targetIndex, direction = 1) => {
    targetIndex = wrapIndex(targetIndex);
    if (isAnimating || isAboutOpen || targetIndex === currentIndex) return;

    resetZoom();
    isAnimating = true;
    detail.classList.add("is-switching");
    transition?.kill();

    if (useLightMotion) {
      fillCluster(targetIndex);
      cluster.setAttribute("aria-hidden", "false");
      const center = Math.floor(clusterCards.length / 2);
      const fromX = direction > 0 ? 96 : -96;
      const exitX = direction > 0 ? -120 : 120;

      transition = gsap.timeline({
        defaults: { ease: "power2.out" },
        onComplete: () => {
          detail.classList.remove("is-switching");
          cluster.setAttribute("aria-hidden", "true");
          gsap.set(cluster, { autoAlpha: 0 });
          gsap.set(clusterCards, { clearProps: "transform,opacity,visibility" });
          transition = null;
          isAnimating = false;
        }
      });

      transition
        .set(cluster, { autoAlpha: 1 })
        .fromTo(
          clusterCards,
          {
            autoAlpha: 0,
            x: (index) => fromX + (index - center) * 12,
            y: (index) => (index % 2 === 0 ? -12 : 14),
            scale: (index) => (index === center ? 0.98 : 0.86)
          },
          {
            autoAlpha: 1,
            x: 0,
            y: (index) => (index % 2 === 0 ? -8 : 10),
            scale: (index) => (index === center ? 1.04 : 0.92),
            duration: 0.28,
            stagger: { amount: 0.12, from: "center" }
          },
          0
        )
        .to(stageImage, { opacity: 0.16, scale: 1.018, duration: 0.18 }, 0)
        .to(filmstrip, { opacity: 0.38, y: 10, duration: 0.18 }, 0)
        .add(() => {
          currentIndex = targetIndex;
          setActiveState(currentIndex);
        }, 0.3)
        .fromTo(stageImage, { opacity: 0.2, scale: 1.018 }, { opacity: 1, scale: 1, duration: 0.28 }, 0.32)
        .to(
          clusterCards,
          {
            autoAlpha: 0,
            x: (index) => exitX + (index - center) * -10,
            y: (index) => (index % 2 === 0 ? -24 : 26),
            scale: 0.86,
            duration: 0.34,
            stagger: { amount: 0.08, from: "center" },
            ease: "power2.inOut"
          },
          0.34
        )
        .to(filmstrip, { opacity: 1, y: 0, duration: 0.22 }, 0.38);
      return;
    }

    fillCluster(targetIndex);
    cluster.setAttribute("aria-hidden", "false");

    const center = Math.floor(clusterCards.length / 2);
    const fromX = direction > 0 ? 180 : -180;
    const passX = direction > 0 ? -250 : 250;

    transition = gsap.timeline({
      defaults: { ease: "power4.out" },
      onComplete: () => {
        detail.classList.remove("is-switching");
        cluster.setAttribute("aria-hidden", "true");
        gsap.set(cluster, { autoAlpha: 0 });
        gsap.set(clusterCards, { clearProps: "transform,opacity,filter,visibility" });
        transition = null;
        isAnimating = false;
      }
    });

    transition
      .set(cluster, { autoAlpha: 1 })
      .fromTo(
        clusterCards,
        {
          autoAlpha: 0,
          x: (index) => fromX + (index - center) * 22,
          y: (index) => (index % 2 === 0 ? -36 : 42),
          scale: 0.74,
          filter: "blur(18px)"
        },
        {
          autoAlpha: 1,
          x: 0,
          y: (index) => (index % 2 === 0 ? -14 : 18),
          scale: (index) => (index === center ? 1.04 : 0.92),
          filter: "blur(0px)",
          duration: 0.56,
          stagger: { amount: 0.16, from: "center" }
        },
        0
      )
      .to(stageImage, { opacity: 0.24, scale: 1.055, filter: "blur(16px)", duration: 0.46, ease: "power3.out" }, 0.04)
      .to(filmstrip, { opacity: 0.18, y: 24, duration: 0.38, ease: "power3.out" }, 0.06)
      .to(clusterCards, { x: (index) => passX + (index - center) * -34, duration: 0.6, stagger: { amount: 0.08, from: direction > 0 ? "start" : "end" }, ease: "power3.inOut" }, 0.5)
      .add(() => {
        currentIndex = targetIndex;
        setActiveState(currentIndex);
      }, 0.72)
      .fromTo(stageImage, { opacity: 0.16, scale: 1.08, filter: "blur(18px)" }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.58, ease: "power4.out" }, 0.76)
      .to(clusterCards, { autoAlpha: 0, y: (index) => (index % 2 === 0 ? -72 : 76), scale: 0.72, filter: "blur(14px)", duration: 0.44, stagger: { amount: 0.1, from: "center" }, ease: "power3.in" }, 0.8)
      .to(filmstrip, { opacity: 1, y: 0, duration: 0.5, ease: "power4.out" }, 0.84);
  };

  thumbs.forEach((thumb) => {
    const handler = () => {
      const targetIndex = Number(thumb.dataset.robotIndex || 0);
      goTo(targetIndex, targetIndex > currentIndex ? 1 : -1);
    };
    thumb.addEventListener("click", handler);
    cleanupCallbacks.push(() => thumb.removeEventListener("click", handler));
  });

  controls.forEach((control) => {
    const handler = () => {
      const direction = control.getAttribute("data-robot-control") === "prev" ? -1 : 1;
      goTo(currentIndex + direction, direction);
    };
    control.addEventListener("click", handler);
    cleanupCallbacks.push(() => control.removeEventListener("click", handler));
  });

  const handleWheel = (event) => {
    if (event.target?.closest("[data-robot-zoom-frame]")) {
      if (isAnimating || isAboutOpen) return;
      event.preventDefault();
      event.stopPropagation();
      setZoomScale(zoomScale + (event.deltaY < 0 ? zoomStep : -zoomStep), true);
      return;
    }
    if (!wheelReady || isAnimating || isAboutOpen || event.deltaY < 70) return;
    wheelReady = false;
    goTo(currentIndex + 1, 1);
    window.setTimeout(() => {
      wheelReady = true;
    }, 900);
  };
  detail.addEventListener("wheel", handleWheel, { passive: false });
  cleanupCallbacks.push(() => detail.removeEventListener("wheel", handleWheel));

  if (!useLightMotion) {
    const imageX = gsap.quickTo(stageImage, "x", { duration: 0.7, ease: "power3.out" });
    const imageY = gsap.quickTo(stageImage, "y", { duration: 0.7, ease: "power3.out" });
    const handlePointerMove = (event) => {
      if (window.innerWidth < 760 || isAnimating || isAboutOpen) return;
      imageX(((event.clientX / window.innerWidth) - 0.5) * 18);
      imageY(((event.clientY / window.innerHeight) - 0.5) * 12);
    };
    const handlePointerLeave = () => {
      imageX(0);
      imageY(0);
    };
    detail.addEventListener("pointermove", handlePointerMove);
    detail.addEventListener("pointerleave", handlePointerLeave);
    cleanupCallbacks.push(() => detail.removeEventListener("pointermove", handlePointerMove));
    cleanupCallbacks.push(() => detail.removeEventListener("pointerleave", handlePointerLeave));
  }

  const handleKeydown = (event) => {
    if (!overlay.classList.contains("is-open")) return;
    if (event.key === "ArrowRight") goTo(currentIndex + 1, 1);
    if (event.key === "ArrowLeft") goTo(currentIndex - 1, -1);
  };
  window.addEventListener("keydown", handleKeydown);
  cleanupCallbacks.push(() => window.removeEventListener("keydown", handleKeydown));

  setActiveState(currentIndex);
  robotDetailCleanup = () => {
    transition?.kill();
    aboutTransition?.kill();
    cleanupCallbacks.forEach((cleanup) => cleanup());
    context.revert();
  };
}

function setupKeyboard() {
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeDetail();
  });
}

function setupGlitch() {
  const target = document.querySelector("#glitchLine");
  if (!target) return;

  let phraseIndex = 0;
  const publishState = () => {
    const state = heroSubtitleStates[phraseIndex];
    document.querySelector(".hero-section")?.setAttribute("data-cosmos-mode", state.mode);
    window.dispatchEvent(
      new CustomEvent("hero:subtitle-state", {
        detail: { ...state, index: phraseIndex }
      })
    );
  };

  publishState();

  setInterval(() => {
    phraseIndex = (phraseIndex + 1) % heroSubtitleStates.length;
    const nextPhrase = heroSubtitleStates[phraseIndex].text;
    target.textContent = nextPhrase;
    target.dataset.text = nextPhrase;
    publishState();
    gsap.fromTo(
      target,
      { opacity: 0.74, y: 2 },
      { opacity: 1, y: 0, duration: 0.22, ease: "power3.out" }
    );
  }, 1040);
}

function setupHeroOpening() {
  const nav = document.querySelector(".hero-nav");
  const title = document.querySelector(".hero-core h1");
  const subtitle = document.querySelector(".hero-subtitle");
  const bottom = document.querySelector(".hero-bottom");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const targets = [nav, title, subtitle, bottom].filter(Boolean);
  if (!targets.length) return;

  if (prefersReducedMotion) {
    gsap.set(targets, { clearProps: "all", opacity: 1 });
    return;
  }

  gsap.set(nav, { opacity: 0, y: -18, filter: "blur(10px)" });
  gsap.set(title, { opacity: 0, scale: 0.965, y: 18, filter: "blur(18px)" });
  gsap.set(subtitle, { opacity: 0, y: 12, filter: "blur(12px)" });
  gsap.set(bottom, { opacity: 0, y: 14, filter: "blur(10px)" });

  gsap
    .timeline({ defaults: { ease: "power4.out" } })
    .to(nav, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.9 }, 0.1)
    .to(title, { opacity: 1, scale: 1, y: 0, filter: "blur(0px)", duration: 1.35 }, 0.26)
    .to(subtitle, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.9 }, 0.88)
    .to(bottom, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.8 }, 1.18);
}

function setupThemeToggle() {
  document.querySelectorAll("[data-theme-tone]").forEach((button) => {
    button.addEventListener("click", () => {
      const tone = button.getAttribute("data-theme-tone") || "dark";
      document.documentElement.dataset.heroTone = tone;
      document
        .querySelectorAll("[data-theme-tone]")
        .forEach((item) => item.classList.toggle("is-active", item === button));
    });
  });
}

function playHeroToWorksFlip() {
  const works = document.querySelector("#works");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReducedMotion) {
    window.__cosmosAPI?.releaseToWorks?.({ duration: 0 });
    return;
  }

  const layer = document.querySelector("#cosmosFlightLayer");
  const flightLimit = window.innerWidth < 760 ? 3 : 5;
  const flights = window.__cosmosAPI?.getFlights?.(flightLimit) || [];
  if (!layer || !flights.length || layer.dataset.running === "true") return;

  const clampFlightSize = (flight, index) => {
    const ratio = Math.max(0.42, Math.min(2.4, (flight.width || 1) / Math.max(flight.height || 1, 1)));
    const minWidth = window.innerWidth < 760 ? 96 : 140;
    const maxFlightWidth = window.innerWidth < 760 ? 180 : 280;
    const preferredWidth = Math.max(minWidth, Math.min(maxFlightWidth, (flight.width || minWidth) * (0.34 + index * 0.018)));
    const width = Math.min(maxFlightWidth, preferredWidth);
    return {
      height: width / ratio,
      width
    };
  };

  const getFlyThroughTarget = (index, total) => {
    const progress = total <= 1 ? 0.5 : index / (total - 1);
    const centerX = window.innerWidth * (0.36 + progress * 0.3);
    const centerY = window.innerHeight * (0.44 + (index % 2 === 0 ? -0.055 : 0.065));
    return {
      x: centerX + (index - (total - 1) / 2) * (window.innerWidth < 760 ? 12 : 34),
      y: centerY
    };
  };

  layer.dataset.running = "true";
  layer.innerHTML = "";
  works?.classList.add("is-flight-active");
  const sprites = flights
    .map((flight, index) => {
      const sprite = document.createElement("img");
      sprite.className = "cosmos-flight-sprite";
      sprite.src = flight.thumb;
      sprite.alt = "";
      sprite.dataset.workId = flight.id;
      sprite.dataset.targetIndex = String(index);
      const startSize = clampFlightSize(flight, index);
      const target = getFlyThroughTarget(index, flights.length);
      const targetSize = {
        height: startSize.height * 0.76,
        width: startSize.width * 0.76
      };
      Object.assign(sprite.style, {
        "--flight-blur": `${4.2 + index * 0.18}px`,
        "--flight-brightness": "1.12",
        "--flight-opacity": "0.94",
        "--flight-scale": "1.018",
        height: `${startSize.height}px`,
        left: `${flight.x - startSize.width / 2}px`,
        top: `${flight.y - startSize.height / 2}px`,
        width: `${startSize.width}px`
      });
      layer.appendChild(sprite);
      sprite.dataset.targetRect = JSON.stringify({
        height: targetSize.height,
        left: target.x - targetSize.width / 2,
        top: target.y - targetSize.height / 2,
        width: targetSize.width
      });
      return sprite;
    })
    .filter(Boolean);

  if (!sprites.length) {
    layer.dataset.running = "false";
    works?.classList.remove("is-flight-active");
    return;
  }

  const state = Flip.getState(sprites);
  window.__cosmosAPI?.releaseToWorks?.({ duration: 0.45 });
  window.__cosmosAPI?.setFlipActive?.(true);
  sprites.forEach((sprite) => {
    const target = JSON.parse(sprite.dataset.targetRect);
    Object.assign(sprite.style, {
      height: `${target.height}px`,
      left: `${target.left}px`,
      top: `${target.top}px`,
      width: `${target.width}px`
    });
  });

  let flightCleaned = false;
  let cleanupTimer = null;
  const cleanupFlight = () => {
    if (flightCleaned) return;
    flightCleaned = true;
    if (cleanupTimer) window.clearTimeout(cleanupTimer);
    gsap.killTweensOf(sprites);
    layer.innerHTML = "";
    layer.dataset.running = "false";
    works?.classList.remove("is-flight-active");
    window.__cosmosAPI?.setFlipActive?.(false);
  };

  gsap.to(sprites, {
    "--flight-blur": "5.5px",
    "--flight-brightness": 0.72,
    "--flight-opacity": 0,
    "--flight-scale": 0.68,
    delay: 0.78,
    duration: 0.62,
    ease: "power2.out",
    stagger: 0.04
  });

  Flip.from(state, {
    absolute: true,
    duration: 1.18,
    ease: "power3.inOut",
    stagger: 0.04,
    onComplete: cleanupFlight,
    onInterrupt: cleanupFlight
  });

  cleanupTimer = window.setTimeout(
    cleanupFlight,
    (1.42 + 0.04 * Math.max(sprites.length - 1, 0) + 0.35) * 1000
  );
}

function setupHeroTransition() {
  const works = document.querySelector("#works");
  if (!works) return;
  let flightPlayed = false;

  const playFlightOnce = () => {
    if (flightPlayed) return;
    flightPlayed = true;
    window.requestAnimationFrame(() => playHeroToWorksFlip());
  };

  ScrollTrigger.create({
    trigger: works,
    start: "top bottom",
    end: "top 18%",
    scrub: true,
    onUpdate: (self) => {
      window.__cosmosAPI?.setTransitionProgress?.(self.progress);
    },
    onLeaveBack: () => {
      window.__cosmosAPI?.setTransitionProgress?.(0);
    }
  });

  ScrollTrigger.create({
    trigger: works,
    start: "top 66%",
    onEnter: playFlightOnce,
    onLeaveBack: () => {
      flightPlayed = false;
    }
  });

  document.querySelector(".scroll-cue")?.addEventListener("click", (event) => {
    event.preventDefault();
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    works.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
    window.setTimeout(playFlightOnce, prefersReducedMotion ? 40 : 520);
  });
}

function setupWorksPreviewMotion() {
  const stage = document.querySelector("[data-works-preview]");
  if (!stage) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const compactLayout = window.matchMedia("(max-width: 900px)").matches;
  const mobileEntranceBase = window.matchMedia("(max-width: 760px)").matches ? 0.32 : 0;
  const panels = [...stage.querySelectorAll("[data-depth-panel]")];
  const tags = [...stage.querySelectorAll("[data-category-tag]")];
  const clamp01 = (value) => Math.max(0, Math.min(1, value));
  const mapRange = (value, inMin, inMax, outMin, outMax) => {
    const amount = clamp01((value - inMin) / Math.max(inMax - inMin, 0.0001));
    return outMin + (outMax - outMin) * amount;
  };
  const smoothstep = (value) => {
    const amount = clamp01(value);
    return amount * amount * (3 - 2 * amount);
  };
  const lerpNumber = (start, end, amount) => start + (end - start) * amount;

  const setActiveCategory = (category = "") => {
    stage.dataset.activeCategory = category;
    tags.forEach((tag) => {
      tag.setAttribute("aria-pressed", category && tag.getAttribute("data-category-tag") === category ? "true" : "false");
    });
  };

  panels.forEach((panel) => {
    panel.addEventListener("pointerenter", () => setActiveCategory(panel.dataset.panelCategory));
    panel.addEventListener("pointerleave", () => setActiveCategory(""));
  });

  tags.forEach((tag) => {
    const category = tag.getAttribute("data-category-tag");
    let touchResetTimer = null;

    tag.setAttribute("aria-pressed", "false");

    const clearTouchActive = () => {
      window.clearTimeout(touchResetTimer);
      touchResetTimer = null;
      tag.classList.remove("is-touch-active");
      if (!tag.classList.contains("is-hovered") && !tag.matches(":focus-visible")) setActiveCategory("");
    };

    const setTouchActive = () => {
      tags.forEach((item) => {
        if (item !== tag) item.classList.remove("is-touch-active");
      });
      window.clearTimeout(touchResetTimer);
      setActiveCategory(category);
      tag.classList.add("is-touch-active");
      touchResetTimer = window.setTimeout(clearTouchActive, 1400);
    };

    tag.addEventListener("pointerenter", () => {
      setActiveCategory(category);
      tag.classList.add("is-hovered");
    });

    tag.addEventListener("pointerleave", () => {
      tag.classList.remove("is-hovered");
      if (!tag.classList.contains("is-touch-active") && !tag.matches(":focus-visible")) setActiveCategory("");
    });

    tag.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && !hasCoarsePointer()) return;
      setTouchActive();
    });

    tag.addEventListener("click", () => {
      if (hasCoarsePointer()) setTouchActive();
    });

    tag.addEventListener("focus", () => {
      setActiveCategory(category);
    });

    tag.addEventListener("blur", () => {
      clearTouchActive();
    });
  });

  const setEntranceProgress = (progress) => {
    stage.style.setProperty("--media-opacity", String(mapRange(progress, 0.28, 0.68, 0, 1).toFixed(3)));
    stage.style.setProperty("--category-opacity", String(mapRange(progress, 0.56, 0.78, 0, 1).toFixed(3)));
    stage.style.setProperty("--category-y", "0px");
    stage.style.setProperty("--category-blur", `${mapRange(progress, 0.56, 0.78, 8, 0).toFixed(2)}px`);
    stage.style.setProperty("--category-scale", "1");
  };

  ScrollTrigger.create({
    trigger: stage,
    start: "top bottom",
    end: "top top",
    scrub: true,
    onUpdate: (self) => setEntranceProgress(self.progress),
    onEnter: () => setEntranceProgress(1),
    onLeaveBack: () => setEntranceProgress(0)
  });

  if (prefersReducedMotion) {
    setEntranceProgress(1);
    return;
  }

  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let targetScroll = 0;
  let currentScroll = 0;
  const clampScroll = (value) => Math.max(0, Math.min(1.04, value));
  const isStageInView = () => {
    const rect = stage.getBoundingClientRect();
    return rect.top < window.innerHeight && rect.bottom > 0;
  };

  const updatePointer = (event) => {
    const parallaxScale = compactLayout ? 0 : 0;
    targetX = (event.clientX / Math.max(window.innerWidth, 1) - 0.5) * parallaxScale;
    targetY = (event.clientY / Math.max(window.innerHeight, 1) - 0.5) * parallaxScale;
  };

  stage.addEventListener("pointermove", updatePointer);
  window.addEventListener("pointermove", updatePointer, { passive: true });
  window.addEventListener("mousemove", updatePointer, { passive: true });
  window.addEventListener("wheel", (event) => {
    if (!isStageInView()) return;
    const wheelStep = Math.sign(event.deltaY) * Math.min(1, Math.abs(event.deltaY) / 80);
    const wheelScale = compactLayout ? 0.012 : 0.006;
    targetScroll = clampScroll(targetScroll + wheelStep * wheelScale);
  }, { passive: true });
  stage.addEventListener("pointerleave", () => {
    targetX = 0;
    targetY = 0;
  });

  const render = () => {
    currentX += (targetX - currentX) * 0.12;
    currentY += (targetY - currentY) * 0.12;
    const stageRect = stage.getBoundingClientRect();
    const stickyTravel = Math.max(stageRect.height - window.innerHeight, 1);
    const stickyProgress = clamp01(-stageRect.top / stickyTravel);
    const scrollGoal = clampScroll(Math.max(stickyProgress, mobileEntranceBase) + targetScroll);
    const scrollEase = compactLayout ? 0.12 : 0.085;
    currentScroll += (scrollGoal - currentScroll) * scrollEase;
    targetScroll *= 0.84;
    if (Math.abs(targetScroll) < 0.001) targetScroll = 0;
    const revealT = smoothstep(mapRange(currentScroll, 0, 0.38, 0, 1));
    const wallT = smoothstep(mapRange(currentScroll, 0.04, 1.04, 0, 1));
    stage.style.setProperty("--mx", currentX.toFixed(4));
    stage.style.setProperty("--my", currentY.toFixed(4));
    stage.style.setProperty("--scroll-shift", currentScroll.toFixed(4));
    stage.style.setProperty("--reveal-progress", revealT.toFixed(4));
    stage.style.setProperty("--cat-1-x", "0px");
    stage.style.setProperty("--cat-1-y", "0px");
    stage.style.setProperty("--cat-2-x", "0px");
    stage.style.setProperty("--cat-2-y", "0px");
    stage.style.setProperty("--cat-3-x", "0px");
    stage.style.setProperty("--cat-3-y", "0px");

    panels.forEach((panel) => {
      const depth = Number.parseFloat(panel.style.getPropertyValue("--depth")) || 0;
      const scrollX = Number.parseFloat(panel.style.getPropertyValue("--scroll-x")) || 0;
      const scrollY = Number.parseFloat(panel.style.getPropertyValue("--scroll-y")) || 0;
      const scrollStart = Number.parseFloat(panel.style.getPropertyValue("--scroll-start")) || 0;
      const scrollEnd = Number.parseFloat(panel.style.getPropertyValue("--scroll-end")) || 1;
      const imageScrollX = Number.parseFloat(panel.style.getPropertyValue("--image-scroll-x")) || 0;
      const imageScrollY = Number.parseFloat(panel.style.getPropertyValue("--image-scroll-y")) || 0;
      const opacity0 = Number.parseFloat(panel.style.getPropertyValue("--opacity0")) || 0;
      const opacity1 = Number.parseFloat(panel.style.getPropertyValue("--opacity1")) || opacity0;
      const blur0 = Number.parseFloat(panel.style.getPropertyValue("--blur0")) || 0;
      const blur1 = Number.parseFloat(panel.style.getPropertyValue("--blur1")) || blur0;
      const brightness0 = Number.parseFloat(panel.style.getPropertyValue("--brightness0")) || 1;
      const brightness1 = Number.parseFloat(panel.style.getPropertyValue("--brightness1")) || brightness0;
      const renderOpacity = lerpNumber(opacity0, opacity1, revealT);
      const renderBlur = lerpNumber(blur0, blur1, revealT);
      const renderBrightness = lerpNumber(brightness0, brightness1, revealT);
      const columnT = smoothstep(mapRange(currentScroll, scrollStart, scrollEnd, 0, 1));
      const panelX = currentX * depth + currentScroll * scrollX;
      const panelY = scrollY * columnT;
      const imageX = currentScroll * imageScrollX;
      const imageY = currentScroll * imageScrollY;
      panel.style.opacity = renderOpacity.toFixed(3);
      panel.style.filter = `blur(${renderBlur.toFixed(3)}px) brightness(${renderBrightness.toFixed(3)}) saturate(1.14) contrast(1.08)`;
      panel.style.transform = `translate3d(${panelX.toFixed(2)}px, ${panelY.toFixed(2)}px, 0) rotate(${panel.style.getPropertyValue("--rotate") || "0deg"}) scale(1)`;
      const image = panel.querySelector("img");
      if (image) {
        image.style.transform = `translate3d(${imageX.toFixed(2)}px, ${imageY.toFixed(2)}px, 0) scale(1)`;
      }
    });

    window.requestAnimationFrame(render);
  };

  render();
}

function setupTypewriter() {
  const line = document.querySelector("#typeLine");
  if (!line) return;

  const text = "from e-commerce visual planning to AI visual engineering expression";
  let index = 0;
  setInterval(() => {
    line.textContent = `${text.slice(0, index)}_`;
    index = (index + 1) % (text.length + 1);
  }, 72);
}

function setupResumeNodes() {
  const nodes = [...document.querySelectorAll("[data-career-node]")];
  const accordion = document.querySelector(".career-accordion");
  const section = document.querySelector("#resume");
  if (!nodes.length) return;
  let currentActiveNode = nodes.find((node) => node.classList.contains("is-active")) || null;
  let hoverLockedUntil = 0;

  const setActiveCareerNode = (activeNode, { allowCollapse = true } = {}) => {
    const nextActiveNode = allowCollapse && activeNode === currentActiveNode ? null : activeNode;
    if (nextActiveNode === currentActiveNode) return;

    nodes.forEach((node) => {
      const isActive = node === nextActiveNode;
      const button = node.querySelector(".career-node-toggle");
      const panel = node.querySelector(".career-node-panel");
      node.classList.toggle("is-active", isActive);
      button?.setAttribute("aria-expanded", isActive ? "true" : "false");
      panel?.setAttribute("aria-hidden", isActive ? "false" : "true");
    });

    currentActiveNode = nextActiveNode;
    section?.classList.toggle("is-career-active", Boolean(nextActiveNode));
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("is-powered", entry.isIntersecting);
      });
    },
    { threshold: 0.35 }
  );

  nodes.forEach((node) => {
    observer.observe(node);
    node.querySelector(".career-node-toggle")?.addEventListener("click", () => setActiveCareerNode(node));
  });

  accordion?.addEventListener("mouseover", (event) => {
    const node = event.target.closest("[data-career-node]");
    if (!node || !accordion.contains(node)) return;
    const now = window.performance.now();
    if (now < hoverLockedUntil && node !== currentActiveNode) return;
    setActiveCareerNode(node, { allowCollapse: false });
    hoverLockedUntil = now + 680;
  });

  accordion?.addEventListener("mouseleave", () => {
    setActiveCareerNode(null);
  });
}

function setupResumeParallax() {
  const windowEl = document.querySelector("[data-resume-parallax]");
  const image = document.querySelector("[data-resume-parallax-image]");
  if (!windowEl || !image) return;

  windowEl.classList.add("is-js-parallax");

  const supportsViewTimeline =
    typeof CSS !== "undefined" &&
    (CSS.supports?.("animation-timeline: view()") || CSS.supports?.("animation-timeline", "view()"));
  windowEl.classList.toggle("is-view-timeline-capable", Boolean(supportsViewTimeline));

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const compactParallax = window.matchMedia("(max-width: 759px)");
  const desktopParallax = {
    focalStart: 92,
    focalEnd: -28,
    maxScale: 1.2,
    minScale: 1.055
  };
  const mobileParallax = {
    focalStart: 82,
    focalEnd: -2,
    maxScale: 1.16,
    minScale: 1.04
  };
  let lastProgress = -1;
  let lastWidth = -1;
  let animationFrame = 0;
  let fallbackTimer = 0;

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const lerp = (from, to, progress) => from + (to - from) * progress;

  const render = () => {
    animationFrame = 0;

    if (reduceMotion.matches) {
      image.style.setProperty("--resume-parallax-scale", "1.03");
      image.style.setProperty("--resume-parallax-focal-y", "50%");
      return;
    }

    const rect = windowEl.getBoundingClientRect();
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight || 1;
    const start = viewportHeight * 0.88;
    const travel = viewportHeight * 0.76 + rect.height;
    const progress = clamp((start - rect.top) / travel, 0, 1);
    const roundedProgress = Number(progress.toFixed(4));
    const viewportWidth = window.innerWidth || document.documentElement.clientWidth || 1;

    if (roundedProgress === lastProgress && viewportWidth === lastWidth) return;
    lastProgress = roundedProgress;
    lastWidth = viewportWidth;

    const settings = compactParallax.matches ? mobileParallax : desktopParallax;
    const centerWeight = 1 - Math.abs(progress - 0.5) * 2;
    const scale = lerp(settings.maxScale, settings.minScale, centerWeight);
    const focalY = lerp(settings.focalStart, settings.focalEnd, progress);

    image.style.setProperty("--resume-parallax-scale", scale.toFixed(3));
    image.style.setProperty("--resume-parallax-focal-y", `${focalY.toFixed(2)}%`);
  };

  const queueRender = () => {
    if (!animationFrame) {
      animationFrame = window.requestAnimationFrame(render);
    }

    if (!fallbackTimer) {
      fallbackTimer = window.setTimeout(() => {
        fallbackTimer = 0;
        if (!animationFrame) return;
        window.cancelAnimationFrame?.(animationFrame);
        render();
      }, 120);
    }
  };

  const requestRender = () => {
    lastProgress = -1;
    lastWidth = -1;
    queueRender();
  };

  render();
  window.setTimeout(render, 260);
  window.setTimeout(render, 720);
  window.addEventListener("scroll", queueRender, { passive: true });
  document.addEventListener("scroll", queueRender, { passive: true, capture: true });
  window.addEventListener("resize", requestRender);
  reduceMotion.addEventListener?.("change", () => {
    lastProgress = -1;
    lastWidth = -1;
    queueRender();
  });
  compactParallax.addEventListener?.("change", requestRender);
}

function setupContactBackgroundParallax() {
  const windowEl = document.querySelector("[data-contact-parallax]");
  const image = document.querySelector("[data-contact-parallax-image]");
  if (!windowEl || !image) return;

  windowEl.classList.add("is-js-parallax");

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const compactParallax = window.matchMedia("(max-width: 759px)");
  const desktopParallax = {
    focalStart: 92,
    focalEnd: -28,
    maxScale: 1.2,
    minScale: 1.055
  };
  const mobileParallax = {
    focalStart: 82,
    focalEnd: -2,
    maxScale: 1.16,
    minScale: 1.04
  };
  let lastProgress = -1;
  let lastWidth = -1;
  let animationFrame = 0;
  let fallbackTimer = 0;

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const lerp = (from, to, progress) => from + (to - from) * progress;

  const render = () => {
    animationFrame = 0;

    if (reduceMotion.matches) {
      image.style.setProperty("--contact-parallax-scale", "1.03");
      image.style.setProperty("--contact-parallax-focal-y", "50%");
      return;
    }

    const rect = windowEl.getBoundingClientRect();
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight || 1;
    const start = viewportHeight * 0.88;
    const travel = viewportHeight * 0.76 + rect.height;
    const progress = clamp((start - rect.top) / travel, 0, 1);
    const roundedProgress = Number(progress.toFixed(4));
    const viewportWidth = window.innerWidth || document.documentElement.clientWidth || 1;

    if (roundedProgress === lastProgress && viewportWidth === lastWidth) return;
    lastProgress = roundedProgress;
    lastWidth = viewportWidth;

    const settings = compactParallax.matches ? mobileParallax : desktopParallax;
    const centerWeight = 1 - Math.abs(progress - 0.5) * 2;
    const scale = lerp(settings.maxScale, settings.minScale, centerWeight);
    const focalY = lerp(settings.focalStart, settings.focalEnd, progress);

    image.style.setProperty("--contact-parallax-scale", scale.toFixed(3));
    image.style.setProperty("--contact-parallax-focal-y", `${focalY.toFixed(2)}%`);
  };

  const queueRender = () => {
    if (!animationFrame) {
      animationFrame = window.requestAnimationFrame(render);
    }

    if (!fallbackTimer) {
      fallbackTimer = window.setTimeout(() => {
        fallbackTimer = 0;
        if (!animationFrame) return;
        window.cancelAnimationFrame?.(animationFrame);
        render();
      }, 120);
    }
  };

  const requestRender = () => {
    lastProgress = -1;
    lastWidth = -1;
    queueRender();
  };

  render();
  window.setTimeout(render, 260);
  window.setTimeout(render, 720);
  window.addEventListener("scroll", queueRender, { passive: true });
  document.addEventListener("scroll", queueRender, { passive: true, capture: true });
  window.addEventListener("resize", requestRender);
  reduceMotion.addEventListener?.("change", () => {
    lastProgress = -1;
    lastWidth = -1;
    queueRender();
  });
  compactParallax.addEventListener?.("change", requestRender);
}

function setupResumeTitleMotion() {
  document.querySelectorAll("[data-resume-title]").forEach((title) => {
    title.addEventListener("pointerenter", () => title.classList.add("is-hovered"));
    title.addEventListener("pointerleave", () => title.classList.remove("is-hovered"));
  });
}

function setupResumeStageChrome() {
  const section = document.querySelector("#resume");
  if (!section) return;

  const update = () => {
    const rect = section.getBoundingClientRect();
    document.body.classList.toggle("is-resume-stage", rect.bottom > 0 && rect.top < window.innerHeight);
  };
  const observer = new IntersectionObserver(update, { threshold: [0, 0.01] });

  observer.observe(section);
  update();
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
}

function setupResumeWorksGallery() {
  const gallery = document.querySelector("[data-resume-cylinder-scene]");
  const viewport = document.querySelector("[data-resume-cylinder-viewport]");
  const stage = document.querySelector("[data-resume-cylinder-stage]");
  const rotor = document.querySelector("[data-resume-cylinder-rotor]");
  const columns = [...document.querySelectorAll("[data-resume-cylinder-column]")];
  if (!gallery || !viewport || !stage || !rotor || !columns.length) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const columnCount = columns.length;
  const angleStep = (Math.PI * 2) / columnCount;
  const maxTilt = 8;
  const desktopArcProfile = {
    radiusScale: 0.48,
    minRadius: 780,
    maxRadius: 980,
    depthScale: 0.82,
    visibleStartFactor: 2.0,
    visibleEndFactor: 5.35,
    centerFactor: 1,
    nearFactor: 3.3,
    spacingScale: 1.06
  };
  const mobileArcProfile = {
    radiusScale: 0.56,
    minRadius: 780,
    maxRadius: 1160,
    depthScale: 1,
    visibleStartFactor: 2.05,
    visibleEndFactor: 3.65,
    centerFactor: 1.15,
    nearFactor: 2.2,
    spacingScale: 1
  };
  const columnTiltOffsets = columns.map(() => 0);
  const wallImages = [...gallery.querySelectorAll("[data-cylinder-card] img")];
  let radius = 980;
  let arcProfile = desktopArcProfile;
  let rotation = angleStep * 2;
  let rotationVelocity = 0;
  let activePointerId = null;
  let previousX = 0;
  let previousTime = 0;
  let previousFrameTime = window.performance.now();
  let smoothedFrameDelta = 1;
  let targetPitch = 0;
  let animationFrame = null;
  let revealObserver = null;
  let hasRevealed = false;
  let imageWarmupStarted = false;
  const columnRenderState = columns.map(() => ({
    zone: "hidden",
    opacity: "",
    pointerEvents: "",
    zIndex: "",
    transform: ""
  }));

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const wrapAngle = (value) => {
    const full = Math.PI * 2;
    let wrapped = value % full;
    if (wrapped < 0) wrapped += full;
    return wrapped;
  };
  const shortestAngle = (value) => {
    const full = Math.PI * 2;
    let angle = value;
    while (angle > Math.PI) angle -= full;
    while (angle < -Math.PI) angle += full;
    return angle;
  };
  const warmupImages = () => {
    if (imageWarmupStarted) return;
    imageWarmupStarted = true;
    wallImages.forEach((image) => {
      image.loading = "eager";
      image.decoding = "async";
      image.decode?.().catch(() => {});
    });
  };
  const measure = () => {
    const width = window.innerWidth || viewport.clientWidth || 1440;
    arcProfile = width < 760 ? mobileArcProfile : desktopArcProfile;
    radius = clamp(width * arcProfile.radiusScale, arcProfile.minRadius, arcProfile.maxRadius);
    stage.style.setProperty("--cylinder-radius", `${radius.toFixed(2)}px`);
  };
  const render = () => {
    columnTiltOffsets[0] += (targetPitch - columnTiltOffsets[0]) * 0.13;
    for (let index = 1; index < columnTiltOffsets.length; index += 1) {
      const follow = Math.max(0.05, 0.13 - index * 0.0048);
      columnTiltOffsets[index] += (columnTiltOffsets[index - 1] - columnTiltOffsets[index]) * follow;
    }

    columns.forEach((column, index) => {
      const angle = shortestAngle(index * angleStep - rotation);
      const x = radius * Math.sin(angle) * arcProfile.spacingScale;
      const z = radius * (1 - Math.cos(angle)) * arcProfile.depthScale;
      const rotateY = -(angle * 180) / Math.PI;
      const absAngle = Math.abs(angle);
      const visibleStart = angleStep * arcProfile.visibleStartFactor;
      const visibleEnd = angleStep * arcProfile.visibleEndFactor;
      const opacity = 1 - clamp((absAngle - visibleStart) / (visibleEnd - visibleStart), 0, 1);
      const zone =
        opacity < 0.08
          ? "hidden"
          : absAngle < angleStep * arcProfile.centerFactor
            ? "center"
            : absAngle < angleStep * arcProfile.nearFactor
              ? "near-edge"
              : "far-edge";
      const tilt = columnTiltOffsets[index] || 0;
      const state = columnRenderState[index];
      const opacityValue = zone === "hidden" ? "0" : (Math.round(opacity * 100) / 100).toFixed(2);
      const pointerEvents = opacity > 0.08 ? "auto" : "none";
      const zIndex = zone === "center" ? "30" : zone === "near-edge" ? "20" : zone === "far-edge" ? "10" : "0";
      const transformValue = `translate3d(${x.toFixed(2)}px, 0, ${z.toFixed(2)}px) rotateY(${rotateY.toFixed(2)}deg) rotateX(${tilt.toFixed(2)}deg)`;

      if (zone !== "hidden" && state.transform !== transformValue) {
        column.style.transform = transformValue;
        state.transform = transformValue;
      }
      if (state.zone !== zone) {
        if (zone === "hidden") {
          state.transform = "";
        } else if (state.transform !== transformValue) {
          column.style.transform = transformValue;
          state.transform = transformValue;
        }
        column.dataset.wallZone = zone;
        state.zone = zone;
      }
      if (state.opacity !== opacityValue) {
        column.style.opacity = opacityValue;
        state.opacity = opacityValue;
      }
      if (state.pointerEvents !== pointerEvents) {
        column.style.pointerEvents = pointerEvents;
        state.pointerEvents = pointerEvents;
      }
      if (state.zIndex !== zIndex) {
        column.style.zIndex = zIndex;
        state.zIndex = zIndex;
      }
    });
  };
  const tick = (now = window.performance.now()) => {
    const rawFrameDelta = clamp((now - previousFrameTime) / 16.6667, 0.45, 1.65);
    smoothedFrameDelta += (rawFrameDelta - smoothedFrameDelta) * 0.16;
    const frameDelta = smoothedFrameDelta;
    previousFrameTime = now;

    if (!reduceMotion.matches) {
      if (activePointerId === null) {
        rotation = wrapAngle(rotation + (0.00115 + rotationVelocity) * frameDelta);
        rotationVelocity *= Math.pow(0.93, frameDelta);
        if (Math.abs(rotationVelocity) < 0.00006) rotationVelocity = 0;
      }
      render();
      animationFrame = window.requestAnimationFrame(tick);
    } else {
      render();
    }
  };
  const release = (event) => {
    if (event.pointerId !== activePointerId) return;
    if (viewport.hasPointerCapture?.(activePointerId)) viewport.releasePointerCapture(activePointerId);
    activePointerId = null;
    viewport.classList.remove("is-dragging");
  };

  const updatePitch = (event) => {
    targetPitch = clamp(-((event.clientY / Math.max(window.innerHeight, 1)) - 0.5) * 2 * maxTilt, -maxTilt, maxTilt);
  };

  viewport.addEventListener("pointerdown", (event) => {
    activePointerId = event.pointerId;
    previousX = event.clientX;
    previousTime = window.performance.now();
    rotationVelocity = 0;
    viewport.classList.add("is-dragging");
    viewport.setPointerCapture(activePointerId);
  });
  viewport.addEventListener("pointermove", (event) => {
    updatePitch(event);
    if (event.pointerId !== activePointerId) return;
    const now = window.performance.now();
    const delta = event.clientX - previousX;
    rotation = wrapAngle(rotation - delta / radius);
    rotationVelocity = -(delta / Math.max(16, now - previousTime)) * 16 / radius;
    previousX = event.clientX;
    previousTime = now;
    render();
  });
  viewport.addEventListener("pointerleave", () => {
    if (activePointerId !== null) return;
    targetPitch = 0;
  });
  viewport.addEventListener("pointerup", release);
  viewport.addEventListener("pointercancel", release);
  window.addEventListener("mousemove", updatePitch, { passive: true });
  window.addEventListener("resize", () => {
    measure();
    render();
  });
  reduceMotion.addEventListener?.("change", () => {
    if (animationFrame !== null) window.cancelAnimationFrame(animationFrame);
    animationFrame = null;
    measure();
    previousFrameTime = window.performance.now();
    tick();
  });

  if (reduceMotion.matches) {
    gallery.classList.add("is-wall-visible");
    hasRevealed = true;
  } else {
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasRevealed) {
            hasRevealed = true;
            warmupImages();
            gallery.classList.add("is-wall-visible");
            revealObserver?.disconnect();
          }
        });
      },
      { threshold: [0.22] }
    );
    revealObserver.observe(gallery);
  }

  measure();
  warmupImages();
  tick();
}

function setupMagnet() {
  document.querySelectorAll("[data-magnetic]").forEach(bindTouchActiveState);
  if (hasCoarsePointer()) return;

  document.querySelectorAll("[data-magnetic]").forEach((button) => {
    button.addEventListener("pointermove", (event) => {
      const rect = button.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;
      button.style.transform = `translate(${x * 0.12}px, ${y * 0.18}px)`;
    });
    button.addEventListener("pointerleave", () => {
      button.style.transform = "translate(0, 0)";
    });
  });
}

function setupScrollMotion() {
  gsap.utils.toArray(".section-head, .cluster-copy, .metric, .reference-head, .reference-feature").forEach((element) => {
    gsap.fromTo(
      element,
      { opacity: 0, y: 40 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: element,
          start: "top 82%"
        }
      }
    );
  });

  gsap.utils.toArray(".archive-card, .reference-project").forEach((card) => {
    gsap.fromTo(
      card,
      { opacity: 0, y: 30 },
      {
        opacity: 1,
        y: 0,
        duration: 0.55,
        ease: "power2.out",
        scrollTrigger: {
          trigger: card,
          start: "top 92%"
        }
      }
    );
  });
}

function initCosmos() {
  const canvas = document.querySelector("#cosmosCanvas");
  if (!canvas || !safeWorks.length) return;
  if (cosmosCleanup) cosmosCleanup();

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  const maxPixelRatio = window.innerWidth < 760 ? 1.25 : 1.65;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, maxPixelRatio));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 86;

  const loader = new THREE.TextureLoader();
  const group = new THREE.Group();
  const mouse = new THREE.Vector2(0, 0);
  const pointer = new THREE.Vector2(0, 0);
  const raycaster = new THREE.Raycaster();
  const meshes = [];
  const colors = {
    commercial: new THREE.Color(0xffffff),
    ai: new THREE.Color(0xdffcff),
    depthFog: new THREE.Color(0x5f5f5f),
    glitch: new THREE.Color(0xff4df3),
    toolchain: new THREE.Color(0xe9ff87)
  };
  const uniqueCosmosWorks = new Map();
  [
    ...pickFeatured("all", 18),
    ...pickFeatured("work-projects", 18),
    ...pickFeatured("creative-visuals", 18),
    ...pickFeatured("ai-dynamic", 18)
  ].forEach((work) => {
    if (work && !uniqueCosmosWorks.has(work.id)) uniqueCosmosWorks.set(work.id, work);
  });
  const isMobileHero = window.innerWidth < 760;
  const cosmosWorks = [...uniqueCosmosWorks.values()].slice(0, window.innerWidth >= 1500 ? 46 : window.innerWidth < 760 ? 22 : 34);
  let activeMode = heroSubtitleStates[0].mode;
  let subtitleIndex = 0;
  let transitionProgress = 0;
  let transitionProgressTween = null;
  let flipActive = false;
  let introCollapseProgress = 0;
  let introFadeProgress = 0;
  let introReturnProgress = 0;
  let introCollapseActive = false;
  let introCompleted = false;
  let distortionBoost = 0;
  let pointerSpeed = 0;
  let lastPointer = { time: performance.now(), x: window.innerWidth / 2, y: window.innerHeight / 2 };
  const introStartedAt = performance.now();
  const introTargetLocal = new THREE.Vector3(0, 0, -16);
  const introTiming = {
    delay: 120000,
    prepare: 1000,
    collapse: 2800,
    fade: 1200,
    return: 1800
  };

  const fract = (value) => value - Math.floor(value);
  const randomAt = (index, seed) => fract(Math.sin(index * seed + seed * 0.17) * 43758.5453);
  const rangeAt = (index, seed, min, max) => min + randomAt(index, seed) * (max - min);
  const clamp01 = (value) => Math.max(0, Math.min(1, value));
  const lerpNumber = (min, max, amount) => min + (max - min) * amount;
  const smoothstep = (value) => {
    const amount = clamp01(value);
    return amount * amount * (3 - 2 * amount);
  };

  function basePositionFor(index) {
    const cluster = index % 6;
    let x = 0;
    let y = 0;

    if (cluster === 0) {
      x = rangeAt(index, 12.7, -60, -42);
      y = rangeAt(index, 5.2, -22, 20);
    } else if (cluster === 1) {
      x = rangeAt(index, 7.1, 42, 60);
      y = rangeAt(index, 9.3, -22, 20);
    } else if (cluster === 2) {
      x = rangeAt(index, 4.4, -42, 42);
      y = rangeAt(index, 8.8, 30, 42);
    } else if (cluster === 3) {
      x = rangeAt(index, 6.6, -42, 42);
      y = rangeAt(index, 11.2, -42, -30);
    } else if (cluster === 4) {
      x = rangeAt(index, 3.8, -72, -56);
      y = rangeAt(index, 10.5, -24, 30);
    } else {
      x = rangeAt(index, 14.4, 56, 72);
      y = rangeAt(index, 2.9, -24, 30);
    }

    if (Math.abs(x) < 32 && Math.abs(y) < 18) {
      y += y < 0 ? -22 : 22;
    }

    const mobileScaleX = isMobileHero ? 0.58 : 1;
    const mobileScaleY = isMobileHero ? 0.82 : 1;
    return new THREE.Vector3(x * mobileScaleX, y * mobileScaleY, -8 - rangeAt(index, 16.1, 0, 28));
  }

  function gridPositionFor(index) {
    const columns = 10;
    const col = index % columns;
    const row = Math.floor(index / columns);
    return new THREE.Vector3(-48 + col * 10.6, 26 - row * 9.2, -13 - row * 0.9);
  }

  function orbitPositionFor(mesh, t) {
    const {
      depthBand,
      depthBase,
      depthPhase,
      index,
      orbitAngle,
      orbitRadiusX,
      orbitRadiusY,
      orbitSkew,
      orbitSpeed
    } = mesh.userData;
    const modeScale = activeMode === "ai" ? 1.075 : activeMode === "toolchain" ? 0.925 : activeMode === "category" ? 1.02 : 1;
    const modeDepth = activeMode === "ai" ? -4.4 : activeMode === "toolchain" ? 3.8 : activeMode === "category" ? -1.5 : 0;
    const angle = orbitAngle + t * orbitSpeed;
    const secondary = angle * 1.75 + depthPhase;
    const x = Math.cos(angle) * orbitRadiusX * modeScale + Math.sin(secondary) * 2.8;
    const y = Math.sin(angle + orbitSkew) * orbitRadiusY * modeScale + Math.cos(secondary * 0.82) * 2.1;
    const z = depthBase + Math.sin(angle * 1.18 + depthPhase + t * 0.018) * depthBand + modeDepth;
    const safeY = Math.abs(y) < 18 && Math.abs(x) < 34 ? (y < 0 ? -18 : 18) : y;
    return new THREE.Vector3(x, safeY, z - (index % 3) * 0.7);
  }

  function targetPositionFor(mesh, t) {
    const { grid, index } = mesh.userData;
    const modeTarget = orbitPositionFor(mesh, t);
    const signX = modeTarget.x === 0 ? (index % 2 === 0 ? 1 : -1) : Math.sign(modeTarget.x);
    const signY = modeTarget.y === 0 ? (index % 3 === 0 ? 1 : -1) : Math.sign(modeTarget.y);

    if (activeMode === "ai") {
      modeTarget.x += signX * 1.8;
      modeTarget.y += signY * 1.2;
    } else if (activeMode === "toolchain") {
      modeTarget.x += ((index % 5) - 2) * 0.48;
      modeTarget.y += ((index % 4) - 1.5) * 0.42;
    } else if (activeMode === "category") {
      modeTarget.x += signX * 0.9;
    }

    if (transitionProgress > 0) {
      modeTarget.lerp(grid, transitionProgress);
    }

    if (introCollapseProgress > 0) {
      const angle = mesh.userData.depthPhase + index * 2.399;
      const fadeT = introFadeProgress;
      const collapseRadius = lerpNumber(window.innerWidth < 760 ? 1.6 : 3.2, 0.18, fadeT);
      const collapseTarget = new THREE.Vector3(
        introTargetLocal.x + Math.cos(angle) * collapseRadius + Math.sin(t * 0.9 + index) * 0.2,
        introTargetLocal.y + Math.sin(angle * 0.82) * collapseRadius * 0.62 + Math.cos(t * 0.7 + index) * 0.16,
        introTargetLocal.z - 4 - (index % 6) * 1.25 + Math.sin(angle + t * 0.44) * 0.7
      );
      modeTarget.lerp(collapseTarget, introCollapseProgress);
    }

    return modeTarget;
  }

  function absorbStateFor(mesh, now, t) {
    const {
      absorbAngle,
      absorbDuration,
      absorbOffset,
      absorbTwist,
      index
    } = mesh.userData;
    const cycle = ((now - introStartedAt + absorbOffset) % absorbDuration) / absorbDuration;
    const born = smoothstep(cycle / 0.1);
    const pull = smoothstep((cycle - 0.42) / 0.34);
    const vanish = smoothstep((cycle - 0.76) / 0.2);
    const visible = born * (1 - vanish) * (1 - pull * 0.34);
    const angle = absorbAngle + t * absorbTwist;
    const radius = lerpNumber(isMobileHero ? 10.5 : 18, isMobileHero ? 2.1 : 3.4, pull);
    const target = new THREE.Vector3(
      introTargetLocal.x + Math.cos(angle) * radius + Math.sin(t * 0.42 + index) * 0.32,
      introTargetLocal.y + Math.sin(angle * 0.78) * radius * 0.38 + Math.cos(t * 0.35 + index) * 0.24,
      introTargetLocal.z - 5 - (index % 7) * 1.25 - vanish * 14
    );

    return {
      opacity: visible,
      pull,
      scale: lerpNumber(1, 0.12, Math.max(pull, vanish)),
      target,
      vanish
    };
  }

  function updateIntroTarget() {
    const title = document.querySelector(".hero-core h1");
    const titleRect = title?.getBoundingClientRect();
    const canvasRect = canvas.getBoundingClientRect();
    const targetX = titleRect ? titleRect.left + titleRect.width / 2 : canvasRect.left + canvasRect.width / 2;
    const targetY = titleRect ? titleRect.top + titleRect.height / 2 : canvasRect.top + canvasRect.height / 2;
    const x = ((targetX - canvasRect.left) / canvasRect.width) * 2 - 1;
    const y = -(((targetY - canvasRect.top) / canvasRect.height) * 2 - 1);
    const projected = new THREE.Vector3(x, y, 0.5).unproject(camera);
    const direction = projected.sub(camera.position).normalize();
    const targetDepth = window.innerWidth < 760 ? -12 : -14;
    const distance = (targetDepth - camera.position.z) / direction.z;
    const worldTarget = camera.position.clone().add(direction.multiplyScalar(distance));
    group.updateMatrixWorld(true);
    introTargetLocal.copy(group.worldToLocal(worldTarget));
  }

  function updateIntroState(now) {
    const elapsed = now - introStartedAt;
    const collapseStart = introTiming.delay + introTiming.prepare;
    const fadeStart = collapseStart + introTiming.collapse;
    const returnStart = fadeStart + introTiming.fade;
    const completeAt = returnStart + introTiming.return;

    if (elapsed < introTiming.delay || elapsed >= completeAt) {
      introCollapseProgress = 0;
      introFadeProgress = 0;
      introReturnProgress = elapsed >= completeAt ? 1 : 0;
      introCollapseActive = false;
      introCompleted = elapsed >= completeAt;
      return;
    }

    const prepareProgress = smoothstep((elapsed - introTiming.delay) / introTiming.prepare);
    const collapseProgress = smoothstep((elapsed - collapseStart) / introTiming.collapse);
    const fadeProgress = smoothstep((elapsed - fadeStart) / introTiming.fade);
    const returnProgress = smoothstep((elapsed - returnStart) / introTiming.return);
    const pullProgress = elapsed < collapseStart ? prepareProgress * 0.22 : 0.22 + collapseProgress * 0.78;

    introCollapseProgress = pullProgress * (1 - returnProgress);
    introFadeProgress = fadeProgress * (1 - returnProgress);
    introReturnProgress = returnProgress;
    introCollapseActive = true;
    introCompleted = false;
    updateIntroTarget();
  }

  cosmosWorks.forEach((work, index) => {
    const texture = loader.load(optimizedImageSrc(work.thumb));
    texture.colorSpace = THREE.SRGBColorSpace;
    const ratio = work.ratio || 1;
    const height = work.orientation === "portrait" ? rangeAt(index, 21.1, 5.8, 8.4) : rangeAt(index, 22.7, 4.2, 6.4);
    const width = Math.min(height * ratio, work.orientation === "portrait" ? 6.4 : 12.2);
    const geometry = new THREE.PlaneGeometry(width, height, 8, 8);
    const material = new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const mesh = new THREE.Mesh(geometry, material);
    const base = basePositionFor(index);
    const orbitAngle = Math.atan2(base.y, base.x) + rangeAt(index, 25.5, -0.22, 0.22);
    mesh.position.copy(base);
    mesh.rotation.z = rangeAt(index, 19.3, -0.18, 0.18);
    mesh.userData = {
      absorbAngle: rangeAt(index, 35.6, 0, Math.PI * 2),
      absorbDuration: rangeAt(index, 36.2, isMobileHero ? 8200 : 6400, isMobileHero ? 10800 : 9200),
      absorbOffset: rangeAt(index, 37.5, 0, isMobileHero ? 10800 : 9200),
      absorbTwist: rangeAt(index, 39.1, -0.34, 0.34),
      base,
      baseScale: rangeAt(index, 34.1, 0.84, 1.08),
      depthBand: rangeAt(index, 28.3, 8.5, 21),
      depthBase: base.z + rangeAt(index, 29.7, -7, 5),
      depthFactor: 0.5,
      depthPhase: rangeAt(index, 27.2, 0, Math.PI * 2),
      edgeFade: 1,
      grid: gridPositionFor(index),
      glitchUntil: 0,
      height,
      id: work.id,
      index,
      originalPositions: geometry.attributes.position.array.slice(),
      orbitAngle,
      orbitRadiusX: Math.max(44, Math.abs(base.x) + rangeAt(index, 30.1, -3, 8)),
      orbitRadiusY: Math.max(26, Math.abs(base.y) + rangeAt(index, 31.4, -2, 7)),
      orbitSkew: rangeAt(index, 32.6, -0.16, 0.16),
      orbitSpeed: rangeAt(index, 33.8, 0.014, 0.036) * (index % 2 === 0 ? 1 : -1),
      thumb: work.thumb,
      width
    };
    mesh.material.opacity = 0;
    group.add(mesh);
    meshes.push(mesh);
  });

  scene.add(group);

  function resize() {
    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    updateIntroTarget();
  }

  function onPointerMove(event) {
    const now = performance.now();
    const distance = Math.hypot(event.clientX - lastPointer.x, event.clientY - lastPointer.y);
    const delta = Math.max(now - lastPointer.time, 16);
    pointerSpeed = Math.min(distance / delta, 5);
    if (pointerSpeed > 1.25 && meshes.length) {
      const mesh = meshes[Math.floor(Math.random() * meshes.length)];
      mesh.userData.glitchUntil = now + 240;
      distortionBoost = Math.max(distortionBoost, 1);
    }
    lastPointer = { time: now, x: event.clientX, y: event.clientY };
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;
    mouse.x = pointer.x;
    mouse.y = pointer.y;
  }

  function onSubtitleState(event) {
    activeMode = event.detail?.mode || "commercial";
    subtitleIndex = event.detail?.index || 0;
    distortionBoost = 1.2;
    meshes.forEach((mesh, index) => {
      if (index % 9 === subtitleIndex) {
        mesh.userData.glitchUntil = performance.now() + 300;
      }
    });
  }

  let animationFrame = 0;
  let frameCount = 0;
  let lastProbeAt = 0;

  function publishCosmosProbe(probe) {
    window.__portfolioProbe = probe;
    canvas.setAttribute("data-probe", JSON.stringify(probe));
  }

  function getDepthProbeCounts() {
    let nearVisibleCount = 0;
    let farFadedCount = 0;
    meshes.forEach((mesh) => {
      if ((mesh.userData.depthFactor || 0) > 0.62 && mesh.material.opacity > 0.5) nearVisibleCount += 1;
      if ((mesh.userData.depthFactor || 0) < 0.42 && mesh.material.opacity < 0.34) farFadedCount += 1;
    });
    return { farFadedCount, nearVisibleCount };
  }

  function getOrbitSignature() {
    const sample = meshes.slice(0, 12);
    const signature = sample.reduce((total, mesh) => (
      total + mesh.position.x * 0.37 + mesh.position.y * 0.41 + mesh.position.z * 0.22
    ), 0);
    return Number(signature.toFixed(3));
  }

  publishCosmosProbe({
    canvasHeight: canvas.height,
    canvasWidth: canvas.width,
    cosmosState: activeMode,
    cosmosMeshes: meshes.length,
    depthOfFieldActive: true,
    distortionActive: false,
    farFadedCount: 0,
    frameCount,
    introCollapseActive,
    introCollapseProgress,
    introCompleted,
    introFadeProgress,
    introReturnProgress,
    nearVisibleCount: 0,
    nonZeroSamples: 0,
    orbitActive: true,
    orbitSignature: 0,
    samplePoints: 6,
    subtitleIndex,
    transitionProgress,
    vignetteActive: true
  });

  function updateCosmosProbe(time) {
    if (time - lastProbeAt < (introCollapseActive ? 180 : 750)) return;
    lastProbeAt = time;
    try {
      const gl = renderer.getContext();
      group.updateMatrixWorld(true);
      camera.updateMatrixWorld(true);
      const vector = new THREE.Vector3();
      const points = meshes.slice(0, 10).map((mesh) => {
        mesh.getWorldPosition(vector);
        vector.project(camera);
        return [vector.x * 0.5 + 0.5, vector.y * 0.5 + 0.5];
      });
      let nonZeroSamples = 0;
      const pixel = new Uint8Array(4);

      points.forEach(([xRatio, yRatio]) => {
        const x = Math.max(0, Math.min(canvas.width - 1, Math.floor(canvas.width * xRatio)));
        const y = Math.max(0, Math.min(canvas.height - 1, Math.floor(canvas.height * yRatio)));
        gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
        if (pixel[0] || pixel[1] || pixel[2] || pixel[3]) nonZeroSamples += 1;
      });
      const depthCounts = getDepthProbeCounts();

      publishCosmosProbe({
        canvasHeight: canvas.height,
        canvasWidth: canvas.width,
        cosmosState: activeMode,
        cosmosMeshes: meshes.length,
        depthOfFieldActive: true,
        distortionActive: distortionBoost > 0.05 || pointerSpeed > 0.35,
        farFadedCount: depthCounts.farFadedCount,
        frameCount,
        introCollapseActive,
        introCollapseProgress: Number(introCollapseProgress.toFixed(3)),
        introCompleted,
        introFadeProgress: Number(introFadeProgress.toFixed(3)),
        introReturnProgress: Number(introReturnProgress.toFixed(3)),
        nearVisibleCount: depthCounts.nearVisibleCount,
        nonZeroSamples,
        orbitActive: true,
        orbitSignature: getOrbitSignature(),
        samplePoints: points.length,
        subtitleIndex,
        transitionProgress: Number(transitionProgress.toFixed(3)),
        vignetteActive: true
      });
    } catch (error) {
      const depthCounts = getDepthProbeCounts();
      publishCosmosProbe({
        canvasHeight: canvas.height,
        canvasWidth: canvas.width,
        cosmosState: activeMode,
        cosmosMeshes: meshes.length,
        depthOfFieldActive: true,
        distortionActive: distortionBoost > 0.05 || pointerSpeed > 0.35,
        error: error.message,
        farFadedCount: depthCounts.farFadedCount,
        frameCount,
        introCollapseActive,
        introCollapseProgress: Number(introCollapseProgress.toFixed(3)),
        introCompleted,
        introFadeProgress: Number(introFadeProgress.toFixed(3)),
        introReturnProgress: Number(introReturnProgress.toFixed(3)),
        nearVisibleCount: depthCounts.nearVisibleCount,
        nonZeroSamples: 0,
        orbitActive: true,
        orbitSignature: getOrbitSignature(),
        samplePoints: 6,
        subtitleIndex,
        transitionProgress: Number(transitionProgress.toFixed(3)),
        vignetteActive: true
      });
    }
  }

  function applyMeshDistortion(mesh, t, isGlitching) {
    const geometry = mesh.geometry;
    const position = geometry.attributes.position;
    const original = mesh.userData.originalPositions;
    const modeWeight = activeMode === "ai" ? 0.18 : activeMode === "toolchain" ? 0.1 : 0.07;
    const depthWeight = (1 - (mesh.userData.depthFactor || 0.5)) * 0.08;
    const distortion = modeWeight + depthWeight + pointerSpeed * 0.018 + distortionBoost * 0.05 + (isGlitching ? 0.38 : 0);

    for (let vertex = 0; vertex < position.count; vertex += 1) {
      const offset = vertex * 3;
      const originalX = original[offset];
      const originalY = original[offset + 1];
      const wave = Math.sin(t * 6 + originalX * 1.7 + originalY * 0.9 + mesh.userData.index);
      position.array[offset] = originalX + (isGlitching ? Math.sin(t * 32 + vertex) * 0.09 : 0);
      position.array[offset + 1] = originalY + (isGlitching ? Math.cos(t * 26 + vertex) * 0.07 : 0);
      position.array[offset + 2] = wave * distortion;
    }

    position.needsUpdate = true;
  }

  function getFlightSprites(limit = 12) {
    const rect = canvas.getBoundingClientRect();
    const vector = new THREE.Vector3();
    group.updateMatrixWorld(true);
    camera.updateMatrixWorld(true);

    return meshes.slice(0, limit).map((mesh) => {
      mesh.getWorldPosition(vector);
      vector.project(camera);
      const x = rect.left + (vector.x * 0.5 + 0.5) * rect.width;
      const y = rect.top + (-vector.y * 0.5 + 0.5) * rect.height;
      const scale = Math.max(0.52, Math.min(1.38, 0.72 + (mesh.userData.depthFactor || 0.5) * 0.56));
      return {
        height: mesh.userData.height * 17 * scale,
        id: mesh.userData.id,
        thumb: mesh.userData.thumb,
        width: mesh.userData.width * 17 * scale,
        x,
        y
      };
    });
  }

  window.__cosmosAPI = {
    getFlights: getFlightSprites,
    releaseToWorks(options = {}) {
      const duration = Math.max(0, Number(options.duration ?? 0.45));
      const transitionProgressProxy = { value: transitionProgress };
      transitionProgressTween?.kill();
      if (duration === 0) {
        transitionProgress = Math.max(transitionProgress, 0.92);
        transitionProgressTween = null;
      } else {
        transitionProgressTween = gsap.to(transitionProgressProxy, {
          value: Math.max(transitionProgress, 0.92),
          duration,
          ease: "power3.out",
          onUpdate: () => {
            transitionProgress = transitionProgressProxy.value;
          },
          onComplete: () => {
            transitionProgress = transitionProgressProxy.value;
            transitionProgressTween = null;
          }
        });
      }
      distortionBoost = 0;
      pointerSpeed = 0;
      meshes.forEach((mesh) => {
        mesh.userData.glitchUntil = 0;
      });
    },
    setFlipActive(value) {
      flipActive = Boolean(value);
    },
    setTransitionProgress(value) {
      transitionProgress = Math.max(0, Math.min(1, Number(value) || 0));
    }
  };

  function render(time) {
    animationFrame = requestAnimationFrame(render);
    frameCount += 1;
    const t = time * 0.001;
    const now = performance.now();
    pointerSpeed *= 0.92;
    distortionBoost *= 0.94;
    const openingProgress = smoothstep((now - introStartedAt) / 1800);
    const driftYaw = Math.sin(t * 0.07) * 0.036;
    const driftPitch = Math.cos(t * 0.055) * 0.018;
    const driftRoll = Math.sin(t * 0.05) * 0.022;
    group.rotation.y += (driftYaw + mouse.x * 0.07 - group.rotation.y) * 0.045;
    group.rotation.x += (driftPitch - mouse.y * 0.045 - group.rotation.x) * 0.045;
    group.rotation.z += (driftRoll - group.rotation.z) * 0.035;
    if (openingProgress < 1 || frameCount % 90 === 0) updateIntroTarget();
    updateIntroState(now);
    raycaster.setFromCamera(pointer, camera);
    const hovered = raycaster.intersectObjects(meshes, false)[0]?.object;

    meshes.forEach((mesh) => {
      const { index } = mesh.userData;
      const target = targetPositionFor(mesh, t);
      const absorbState = absorbStateFor(mesh, now, t);
      const targetDepthFactor = clamp01((target.z + 60) / 56);
      const introMotionMute = 1 - introCollapseProgress * 0.88;
      const parallaxWeight = (0.36 + targetDepthFactor * 0.82) * introMotionMute * (1 - absorbState.pull * 0.72);
      const parallaxX = mouse.x * (0.2 + (index % 5) * 0.13) * parallaxWeight;
      const parallaxY = mouse.y * (0.2 + (index % 4) * 0.11) * parallaxWeight;
      const pulse = Math.sin(t * 0.7 + index) * 0.28 * introMotionMute;
      target.x += parallaxX + pulse;
      target.y += parallaxY + Math.cos(t + index) * 0.18 * introMotionMute;
      target.lerp(absorbState.target, absorbState.pull * 0.86);
      mesh.position.lerp(target, 0.052 + transitionProgress * 0.055 + introCollapseProgress * 0.145 + absorbState.pull * 0.052 + absorbState.vanish * 0.08);

      const isGlitching = mesh.userData.glitchUntil > now;
      const depthFactor = clamp01((mesh.position.z + 60) / 56);
      const edgeX = clamp01((Math.abs(mesh.position.x) - 48) / 30);
      const edgeY = clamp01((Math.abs(mesh.position.y) - 29) / 18);
      const edgeFade = Math.max(0.24, 1 - Math.max(edgeX * 0.62, edgeY * 0.68));
      const transitionFade = 1 - transitionProgress * 0.64;
      const depthOpacity = lerpNumber(0.16, 0.82, depthFactor);
      const focusBoost = mesh === hovered ? 0.12 : 0;
      const glitchBoost = isGlitching ? 0.1 : 0;
      const introOpacity = (1 - introCollapseProgress * 0.12) * (1 - introFadeProgress * 0.985);
      const targetOpacity = flipActive ? 0.08 : Math.min(0.9, (depthOpacity + focusBoost + glitchBoost) * edgeFade) * transitionFade * introOpacity * openingProgress * absorbState.opacity;
      const modeColor = isGlitching ? colors.glitch : activeMode === "toolchain" ? colors.toolchain : activeMode === "ai" ? colors.ai : colors.commercial;
      const colorTarget = colors.depthFog.clone().lerp(modeColor, 0.38 + depthFactor * 0.62);
      colorTarget.multiplyScalar(lerpNumber(0.72, 1.16, depthFactor));
      mesh.userData.depthFactor = depthFactor;
      mesh.userData.edgeFade = edgeFade;
      mesh.material.opacity += (targetOpacity - mesh.material.opacity) * 0.09;
      mesh.material.color.lerp(colorTarget, 0.14);
      mesh.renderOrder = Math.round(depthFactor * 1000);
      mesh.rotation.x += ((Math.sin(t * 0.22 + index) * 0.025) - mesh.rotation.x) * 0.05;
      mesh.rotation.y += ((Math.cos(t * 0.18 + index) * 0.036) - mesh.rotation.y) * 0.05;
      mesh.rotation.z += (isGlitching ? Math.sin(t * 40 + index) * 0.006 : Math.sin(t * 0.35 + index) * 0.0008);
      const introScale = Math.max(0.08, 1 - introCollapseProgress * 0.34 - introFadeProgress * 0.58);
      const targetScale = (mesh.userData.baseScale * lerpNumber(0.72, 1.2, depthFactor) + (mesh === hovered ? 0.12 : 0) + (isGlitching ? 0.06 : 0)) * introScale * absorbState.scale;
      const nextScale = mesh.scale.x + (targetScale - mesh.scale.x) * 0.08;
      mesh.scale.setScalar(nextScale);
      applyMeshDistortion(mesh, t, isGlitching);
    });

    renderer.render(scene, camera);
    updateCosmosProbe(time);
  }

  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("hero:subtitle-state", onSubtitleState);
  resize();
  render(0);

  cosmosCleanup = () => {
    cancelAnimationFrame(animationFrame);
    transitionProgressTween?.kill();
    window.removeEventListener("resize", resize);
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("hero:subtitle-state", onSubtitleState);
    window.__cosmosAPI = null;
    meshes.forEach((mesh) => {
      mesh.geometry.dispose();
      mesh.material.map?.dispose();
      mesh.material.dispose();
    });
    renderer.dispose();
  };
}

function boot() {
  renderPage();
  refreshIcons();
  setupFilters();
  setupOpeners();
  setupHeroNavAnchors();
  setupTouchActiveControls();
  preloadRobotVacuumImages();
  setupCategoryArchiveLinks();
  setupKeyboard();
  setupGlitch();
  setupHeroOpening();
  setupThemeToggle();
  setupTypewriter();
  setupResumeNodes();
  setupResumeParallax();
  setupResumeTitleMotion();
  setupResumeStageChrome();
  setupResumeWorksGallery();
  setupContactBackgroundParallax();
  setupMagnet();
  setupScrollMotion();
  initCosmos();
  setupHeroTransition();
  setupWorksPreviewMotion();
  if (window.location.hash) {
    window.setTimeout(() => {
      document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: "auto", block: "start" });
    }, 180);
  }
  console.info(`Portfolio assets generated at ${generatedAt || summary.generatedAt || "n/a"}`);
}

boot();
