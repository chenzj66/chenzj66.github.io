"use strict";
// Each source refers to one photographed board, not every board built around its SoC.
const Photos={
  "rk3588": {
    "title": "ROCK 5 Model B",
    "src": "./photos/rk3588.webp",
    "source": "https://commons.wikimedia.org/wiki/File:ROCK_5_Model_B.jpg",
    "credit": "Stang",
    "license": "by/4.0"
  },
  "jetson-nano": {
    "title": "Jetson Nano Developer Kit",
    "src": "./photos/jetson-nano.webp",
    "source": "https://commons.wikimedia.org/wiki/File:NVIDIA_Jetson_Nano_Developer_Kit_(40650423303).jpg",
    "credit": "SparkFun Electronics",
    "license": "by/2.0"
  },
  "raspberry-pi-5": {
    "title": "Raspberry Pi 5",
    "src": "./photos/raspberry-pi-5.webp",
    "source": "https://commons.wikimedia.org/wiki/File:Raspberry_Pi_5_Board.jpg",
    "credit": "SimonWaldherr",
    "license": "by-sa/4.0"
  },
  "milkv-duo": {
    "title": "Milk-V Duo · CV1800B",
    "src": "https://milkv.io/docs/duo/duo-v1.2.png",
    "source": "https://milkv.io/docs/duo/getting-started/duo",
    "credit": "Milk-V"
  },
  "licheerv-nano": {
    "title": "LicheeRV Nano · SG2002",
    "src": "./photos/licheerv-nano.webp",
    "source": "https://wiki.sipeed.com/hardware/en/lichee/RV_Nano/1_intro.html",
    "credit": "Sipeed",
    "license": "MIT"
  },
  "rv1106g3": {
    "title": "Luckfox Pico Zero",
    "src": "https://www.luckfox.com/image/cache/catalog/development-board/Luckfox-Pico-Zero/Luckfox-Pico-Zero-1-544x544.jpg",
    "source": "https://www.luckfox.com/Luckfox-Pico-Zero",
    "credit": "Luckfox"
  },
  "rv1106g2": {
    "title": "Luckfox Pico Pi B",
    "src": "https://wiki.luckfox.com/img/Luckfox/Luckfox%20Pico%20PI/images/Pico-B.webp",
    "source": "https://wiki.luckfox.com/Luckfox-Pico-Pi/",
    "credit": "Luckfox"
  },
  "stm32n6": {
    "title": "ATK STM32N647",
    "src": "https://wiki.alientek.com/assets/images/dnn647-hardware-6e8861caa496abc48e6f6a58be4c23a6.png",
    "source": "https://wiki.alientek.com/docs/Boards/STM32/DNN647/start-guide/stm32n647-board-introduction/",
    "credit": "ALIENTEK"
  },
  "k230d": {
    "title": "BPI-CanMV-K230D-Zero",
    "src": "https://docs.banana-pi.org/bpi-k230d/banana_pi_bpi-canmv-k230d-zero_1.jpg",
    "source": "https://docs.banana-pi.org/en/BPI-K230D/Photo_BPI-CanMV-K230D",
    "credit": "Banana Pi"
  },
  "jetson-orin": {
    "title": "Jetson Orin Nano Developer Kit",
    "src": "./photos/jetson-orin.webp",
    "source": "https://www.mdpi.com/1424-8220/25/10/3126#fig2-sensors-25-03126",
    "credit": "Isidro Robledo-Vega et al., Sensors 2025, 25(10), 3126 · Fig. 2(b)",
    "license": "by/4.0"
  },
  "nt98566": {
    "title": "NT98566 + IMX335",
    "src": "https://cms-pic.yhzz.com.cn/1682810496994.jpg",
    "source": "https://www.yhzz.com.cn/a/11979.html",
    "credit": "云恒"
  },
  "orangepi-aipro": {
    "title": "Orange Pi AIpro · 310B",
    "src": "https://hackster.imgix.net/uploads/attachments/1660278/image_Q5Fkr2UHRK.png",
    "source": "https://www.hackster.io/news/orange-pi-goes-after-high-performance-edge-ai-partners-with-huawei-for-orange-pi-aipro-ba9d79068797",
    "credit": "Orange Pi / Hackster.io"
  }
};
function hardwarePhoto(b){
  const item=Photos[b.id];
  const placeholder=Silicon.board(b);
  if(!item)return placeholder;
  return `<span class="product product-${b.id}">${placeholder}<img class="real" alt="${esc(item.title)}" src="${esc(item.src)}" decoding="async" referrerpolicy="no-referrer" draggable="false"></span>`;
}
// Network errors must not block the deployment workflow.
document.addEventListener("load",event=>{
  if(event.target.matches?.("img.real"))event.target.parentElement.classList.add("ready");
},true);
document.addEventListener("error",event=>{
  if(!event.target.matches?.("img.real"))return;
  const product=event.target.parentElement;
  product.classList.add("fallback");
  product.title=t("照片未能加载，显示示意图","Photo unavailable. Illustration shown.");
  event.target.remove();
},true);
function photoCredits(){
  const rows=Targets.map(board=>{
    const it=Photos[board.id];
    if(!it)return "";
    const link=(url,name)=>`<a class="link" rel="noopener noreferrer" target="_blank" href="${url}">${esc(name)} ${icon("up",13)}</a>`;
    const license=it.license==="MIT"?link("./photos/sipeed-LICENSE.txt","MIT"):it.license?
      link("https://creativecommons.org/licenses/"+it.license+"/","CC "+it.license.replace("/"," ").toUpperCase()):t("来源网站提供图片","Image from source site");
    return `<li><div>${link(it.source,it.title)}<small>${esc(it.credit)}</small></div><span>${license}</span></li>`;
  }).join("");
  view.innerHTML=`<section class="container page guide"><a class="link back" href="#hardware">${icon("back")} ${t("返回硬件列表","Back to hardware")}</a>
   ${title(t("实物照片与来源","Board photography"),t("照片展示对应平台的具体板型，实际接口取决于硬件版本。如原站图片加载失败，会显示标有“示意图”的插画。","Each photo shows a specific reference board. Connectors vary by revision. A labeled illustration appears if an external photo cannot load."),"NLM STUDIO")}
   <ul class="credits">${rows}</ul><p class="aside">${t("开放许可的照片经过缩放并转为 WebP。Orin Nano 展示论文图 2(b) 的右侧开发板，ROCK 5B 横向展示。树莓派 5 的缩略图沿用 CC BY-SA 4.0。其他实物图片通过原站链接展示，权利归相应作者。","Openly licensed images are resized and encoded as WebP. The Orin Nano view shows panel 2(b) on the right, and the ROCK 5B is shown horizontally. The Raspberry Pi 5 thumbnail retains CC BY-SA 4.0. Other images are linked from their respective sources and belong to their owners.")}</p></section>`;
}
