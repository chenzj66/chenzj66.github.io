"use strict";
function guide(){
  const items=[
    [t("浏览器能完成哪些步骤？","What runs in the browser?"),t("在 AnyEdge AI 上，NLM Studio 网页版可以检查模型文件头、展示可用的编译后端、生成部署计划并分析报告。它不上传权重，也不会直接访问 USB 或 SSH。桌面版 NLM Studio 在本机调用 SDK 和板端 Runtime。","NLM Studio on AnyEdge AI examines file headers, suggests a backend, exports a plan and analyzes reports locally. No weights are uploaded. NLM Studio handles SDKs and hardware access on your computer.")],
    [t("1　选硬件，准备模型","1　Choose a board and model"),t("在硬件平台中选择板型。先用示例规划也可以。若使用原始权重，建议同时选择 config.json 和对应的 Safetensors 文件。网页只检查部分元数据，实际支持取决于目标 SDK 和模型版本。","Choose a board or start with an example. For source weights, select config.json and the matching Safetensors together. The preview checks metadata. The target SDK determines final support.")],
    [t("2　从网页交给桌面版","2　Hand off to the desktop"),t("点击下载 Studio 部署计划，得到 .nlmplan。将其拖进 Windows 版 NLM Studio，或在首页选择导入网页计划。确认板型与后端，再选择本地模型目录或文件。计划中没有模型权重、登录凭据或可执行指令。桌面端为研究预览版，当前网页未提供公开安装包。","Download the .nlmplan file, then drop it into NLM Studio on Windows. Review the board and backend and choose your local model. The plan contains no weights, credentials or commands. The research desktop build is not distributed on this site.")],
    [t("3　授权编译和上板","3　Authorize the build"),t("在 SDK 与 IDE 配置厂商工具。Linux 板先验证主机指纹和密钥，再通过 SSH 读取设备信息。检查实测能力或参考契约、所选后端和部署位置，确认后执行编译、部署并推理。厂商编译器与设备必须匹配。","Set tool paths in SDK & IDE. For Linux, verify the host key and SSH login first. Review the profile, backend and target before authorizing the build, deployment and inference.")],
    [t("4　导入真实的 Profile","4　Explore a measured profile"),t("在桌面版性能分析页导出 JSON，回到网页的性能分析页拖入文件。查看首 token、解码速度与组件耗时。只有实板运行才能测得真实成绩，演示数据仅用于体验图表。","Export JSON from the desktop Profile page and drop it into the web app. Explore first-token latency, throughput and component timing. Sample charts are illustrative only.")],
    [t("如何选择 RK3588 或昇腾路线？","Which backend for RK3588 or Ascend?"),t("RK3588 / RK3588S 的 NPU 走 RKLLM。Orange Pi AIpro 昇腾 310B 的 NPU 实验路线面向 SmolLM2-135M-Instruct，板端需有 ATC 与推理环境。两款设备也可以选择 CPU 路线运行 GGUF。","RK3588 / RK3588S NPU uses RKLLM. The experimental Orange Pi AIpro Ascend 310B route targets SmolLM2-135M-Instruct and needs ATC and the inference toolkit. Both boards can also run GGUF on CPU.")]
  ];
  view.innerHTML='<section class="container page guide">'+title(t("使用指南","Quick guide"),t("从一个部署计划开始，完成首次板端推理。","From a deployment plan to the first on-board response."),"QUICK START")+
    items.map(([h,p],i)=>'<details '+(i<2?"open":"")+'><summary>'+h+icon("right")+'</summary><p>'+p+'</p></details>').join("")+
    '<a href="#hardware" class="btn primary">'+t("选择硬件","Select hardware")+icon("arrow")+'</a></section>';
}
function render(scroll=true){
  const [part,id,preference]=location.hash.slice(1).split("/");
  const pages={home,boards,studio,profile,guide,credits:photoCredits};
  page=Object.hasOwn(pages,part)?part:"home";
  if(page==="studio"&&id){
    const target=Targets.find(b=>b.id===id);
    if(target&&(target!==selected||scroll&&target.routes.includes(preference)&&backend!==preference)){
      selected=target;model=null;backend=target.routes.includes(preference)?preference:target.routes[0]
    }
  }
  document.title="AnyEdge AI · "+(page==="home"?t("端侧语言模型部署","Edge language models"):page==="credits"?t("图片来源","Photo credits"):page==="studio"?"NLM Studio · "+selected.name:nav().find(n=>n[0]===page)[1]);
  layout();pages[page]();
  if(scroll){if(part==="hardware")$("#hardware").scrollIntoView();else window.scrollTo(0,0);view.focus({preventScroll:true})}
}
window.addEventListener("hashchange",()=>{ticket++;error="";$("#toast").classList.remove("visible");render()});
window.addEventListener("dragover",e=>e.preventDefault());
window.addEventListener("drop",e=>e.preventDefault());
render();
