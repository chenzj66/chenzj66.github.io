"use strict";
const $=selector=>document.querySelector(selector);
const view=$("#main");
const iconPaths={
  arrow:"M4 12h16m-6-6 6 6-6 6",up:"M5 19 19 5M6 5h13v13",back:"M20 12H4m6-6-6 6 6 6",
  chart:"M4 19V5m0 14h16M8 15v-4m5 4V6m5 9V9", file:"M5 3h9l5 5v13H5zM14 3v6h5M9 13h6m-6 4h4",
  chip:"M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3",
  shield:"M12 2 4 5v6c0 6 4 9 8 11 4-2 8-5 8-11V5zM8.5 12l2 2 5-5",
  upload:"M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5",download:"M12 3v13m-5-5 5 5 5-5M4 17v4h16v-4",
  tick:"M5 12l5 5L20 6",right:"M9 6l6 6-6 6",menu:"M4 6h16M4 12h16M4 18h16",
  search:"M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6",
  globe:"M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM3 12h18M12 3c-5 4-5 14 0 18 5-4 5-14 0-18Z",
  pin:"M9 4h6v6h4l-7 8-7-8h4zM12 18v4",
  layers:"M12 3 2 8l10 5 10-5Zm-10 9 10 5 10-5M2 16l10 5 10-5",
  bolt:"M14 2 4 14h7l-1 8 10-13h-7z",time:"M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v5l3 2",
  book:"M4 4h5q3 0 3 3 0-3 3-3h5v15h-5q-3 0-3 2 0-2-3-2H4zM12 7v14"
};
const icon=(name,size=18)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${iconPaths[name]}"/></svg>`;
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let en=false;
try{en=localStorage.getItem("nlmStudioLocale")==="en"}catch{}
const t=(cn,eng)=>en?eng:cn;
const nav=()=>[["home",t("首页","Home")],["boards",t("硬件平台","Hardware")],["profile",t("性能分析","Profile")],["guide",t("使用指南","Guide")]];
const brand=()=>`<a href="#home" class="brand" aria-label="AnyEdge AI"><img src="./studio.svg" alt="" width="39" height="39">AnyEdge <span>AI</span></a>`;
const sourceUrl=location.hostname==="anyedgeai.github.io"
  ?"https://github.com/anyedgeai/anyedgeai.github.io"
  :"https://github.com/chenzj66/chenzj66.github.io/tree/main/anyedgeai";
let page="", selected=Targets[0], backend=selected.routes[0], model=null, filter="all", activeRow=0, report=null, example=true, error="",timer=0, ticket=0;
const human=bytes=>bytes>=2**30?(bytes/2**30).toFixed(2)+" GiB":(bytes/2**20).toFixed(1)+" MiB";
const typeNames=()=>({hf:t("原始权重","HF weights"),gguf:"GGUF",rkllm:"RKLLM"});
function notify(text){
  const el=$("#toast");el.textContent=text;el.classList.add("visible");
  clearTimeout(timer);timer=setTimeout(()=>el.classList.remove("visible"),3400);
}
function download(name,content,mime="application/json"){
  const url=URL.createObjectURL(new Blob([content],{type:mime}));
  const a=document.createElement("a");a.href=url;a.download=name;document.body.append(a);
  a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function layout(){
  document.documentElement.lang=en?"en":"zh-CN";
  const current=page==="studio"?"boards":page;
  $("#header").innerHTML=`<div class="container top">${brand()}
    <nav id="nav">${nav().map(([id,label])=>`<a href="#${id}" ${current===id?'aria-current="page"':""}>${label}</a>`).join("")}</nav>
    <div class="tools"><button id="lang" aria-label="${t("Switch to English","切换到中文")}">${icon("globe",17)} ${t("EN","中文")}</button>
    <a class="btn small dark" href="#studio">NLM Studio ${icon("up",15)}</a>
    <button id="menu" aria-label="${t("导航","Navigation")}" aria-controls="nav" aria-expanded="false">${icon("menu",22)}</button></div>
    </div>`;
  $("#footer").innerHTML=`<div class="container foot">${brand()}<span>${t("面向端侧语言模型的研究工具","Research tools for on-device language models")}</span>
    <a href="#credits">${t("图片来源","Credits")}</a><a href="#guide">${t("使用指南","Guide")}</a><a href="${sourceUrl}" target="_blank" rel="noopener">GitHub ${icon("up",14)}</a></div>`;
  $("#lang").onclick=()=>{en=!en;try{localStorage.setItem("nlmStudioLocale",en?"en":"zh")}catch{}error="";render(false)};
  $("#menu").onclick=()=>$("#menu").setAttribute("aria-expanded",String($("#nav").classList.toggle("open")));
  $("#nav").onclick=()=>{$("#nav").classList.remove("open");$("#menu").setAttribute("aria-expanded","false")};
}
function card(board){
  const preferred=page==="boards"&&filter!=="all"?board.routes.find(key=>Routes[key].type===filter):null;
  let route=Routes[preferred||board.routes[0]];
  return `<a href="#studio/${board.id}${preferred?"/"+preferred:""}" class="card">
    <div class="art" title="${esc(Photos[board.id].title)}">${hardwarePhoto(board)}<span class="small-code">${board.routes.map(r=>Routes[r].type).join(" / ")}</span></div>
    <div class="cardBody"><div><h3>${board.name}</h3><p>${route.label} <i>·</i> ${board.port}</p></div><span class="go">${icon("up",17)}</span></div></a>`;
}
function home(){
  view.innerHTML=`<section class="hero"><div class="container stage"><div class="intro">
    <div class="eyebrow"><b></b>${t("端侧语言模型部署平台","EDGE LANGUAGE MODEL STUDIO")}</div>
    <h1>${t("让语言模型<br><em>跑在你的板子上。</em>","Language models.<br><em>On your device.</em>")}</h1>
    <p>${t("选择开发板，生成编译和部署计划。<br class='wide'>用 NLM Studio 上板推理，在这里分析性能。","Choose your board and plan the build. Deploy with NLM Studio, then explore your results here.")}</p>
    <div class="actions"><a href="#hardware" class="btn primary">${t("开始部署","Get started")} ${icon("arrow",20)}</a>
    <a href="#profile" class="btn outline">${icon("chart",19)} ${t("体验性能分析","Explore Profile")}</a></div>
    </div><div class="visual">${Silicon.hero()}</div></div></section>
    <section class="container featured" id="hardware"><div class="sectionHead"><div><h2>${t("选择目标硬件","Choose your hardware")}</h2></div>
    <span class="total">${Targets.length} ${t("款硬件","targets")}</span></div>
    <div class="cards">${Targets.map(card).join("")}</div></section>
    <section class="container story"><div class="sectionHead"><h2>${t("从权重到首个 token","From weights to first token")}</h2><a class="link" href="#guide">${t("了解部署流程","Read the guide")} ${icon("arrow",17)}</a></div>
    <div class="storyRow">${[
      ["chip","01","Profiler",t("查看硬件资源，区分板端实测和参考契约。","Inspect resources and separate real measurements from reference profiles.")],
      ["layers","02","Compiler",t("确认后端、模型格式和工具链，生成可交接的计划。","Check your model and vendor tools. Export a plan to the desktop.")],
      ["bolt","03","Runtime",t("在设备上推理，回到浏览器查看延迟、吞吐和内存。","Run on your board and review latency, speed and memory here.")]
    ].map(([i,n,h,p])=>`<article><div class="miniIcon">${icon(i,22)}</div><h3>${h}</h3><p>${p}</p></article>`).join("")}</div></section>`;
  const v=$(".visual");
  if(matchMedia("(hover:hover) and (prefers-reduced-motion:no-preference)").matches){
    v.onpointermove=e=>{
      const r=v.getBoundingClientRect();
      v.style.setProperty("--dx",((e.clientX-r.left)/r.width-.5)*16+"px");
      v.style.setProperty("--dy",((e.clientY-r.top)/r.height-.5)*12+"px");
    };
    v.onpointerleave=()=>{v.style.removeProperty("--dx");v.style.removeProperty("--dy")};
  }
}
function title(label,hint,tag){return `<div class="title"><div class="eyebrow"><b></b>${tag}</div><h1>${label}</h1><p>${hint}</p></div>`}
function boards(){
  view.innerHTML=`<section class="container page">${title(t("选择目标硬件","Choose your board"),t("按板型选择部署路线。打开设备卡片即可查看所需工具和支持的模型格式。","Choose a target to see supported model formats and required tools."),"HARDWARE   /   12")}
  <div class="filters"><div class="segmented">${["all","NPU","GPU","CPU"].map(f=>`<button data-filter="${f}" aria-pressed="${f===filter}">${f==="all"?t("全部","All"):f}</button>`).join("")}</div>
  <label class="search">${icon("search")}<input type="search" id="query" autocomplete="off" placeholder="${t("搜索板型、芯片或 SDK","Search hardware or SDK")}" aria-label="${t("搜索硬件","Search hardware")}"></label></div>
  <div class="cards" id="catalog"></div>
  <p class="aside">${t("实物图以对应开发板为例。部署前请核对硬件版本、固件和 SDK。","Photos show representative boards. Confirm firmware and SDK compatibility before deployment.")}</p></section>`;
  function list(){
    let q=$("#query").value.toLowerCase().trim();
    let rows=Targets.filter(b=>(filter==="all"||b.routes.some(r=>Routes[r].type===filter))&&
      [b.name,b.id,b.family,b.mark,b.id==="raspberry-pi-5"?"树莓派":"",b.routes.map(r=>Routes[r].label).join(" ")].join(" ").toLowerCase().includes(q));
    $("#catalog").innerHTML=rows.map(card).join("")||`<p class="empty">${t("没有匹配的板型，请换个关键词。","No match. Try a different search.")}</p>`;
  }
  $("#query").oninput=list;
  document.querySelectorAll("[data-filter]").forEach(btn=>btn.onclick=()=>{
    filter=btn.dataset.filter;document.querySelectorAll("[data-filter]").forEach(b=>b.setAttribute("aria-pressed",String(b===btn)));list();
  });list();
}
function dropZone(label,sub,accept,kind){
  return `<button class="drop" id="drop">${icon("upload",24)}<strong>${label}</strong><small>${sub}</small></button>
    <input id="pick" type="file" accept="${accept}" hidden ${kind==="model"?"multiple":""}>
    <p class="error" role="alert">${esc(error)}</p>`;
}
function connectDrop(onfiles){
  const drop=$("#drop"),input=$("#pick");
  drop.onclick=()=>input.click();
  input.onchange=()=>{if(input.files.length)onfiles([...input.files])};
  drop.ondragover=e=>{e.preventDefault();drop.classList.add("over")};
  drop.ondragleave=()=>drop.classList.remove("over");
  drop.ondrop=e=>{e.preventDefault();drop.classList.remove("over");onfiles([...e.dataTransfer.files])};
}
async function pickModel(files){
  const rev=++ticket;
  const fail=message=>{throw new Error(message)};
  try{
    const by=suffix=>files.find(f=>f.name.toLowerCase().endsWith(suffix));
    if(files.length>1&&(!by(".safetensors")||files.some(f=>!/(?:\.safetensors|\.json)$/i.test(f.name))))fail(t("请只选择一个模型，或一起选择配置和 Safetensors。","Select one model, or a config with Safetensors."));
    const f=by(".gguf")||by(".rkllm")||by(".safetensors")||by("config.json");
    if(!f||!f.size)fail(t("请选择模型文件或 config.json。请勿直接拖入文件夹。","Choose a file or config.json. Folders are not supported."));
    let format="",name=f.name,sub="",cfg=null;
    const config=files.find(item=>item.name.toLowerCase()==="config.json");
    if(config){
      if(config.size>1048576)fail(t("配置文件过大。","Config exceeds 1 MiB."));
      cfg=JSON.parse(await config.text());
      if(typeof cfg?.model_type!=="string")fail(t("配置缺少 model_type。","Missing model_type."));
      sub=[cfg.model_type,cfg.hidden_size&&"d="+Number(cfg.hidden_size),cfg.num_hidden_layers&&"L="+Number(cfg.num_hidden_layers)].filter(Boolean).join(" · ");
    }
    const header=new DataView(await f.slice(0,24).arrayBuffer());
    if(f===config)format="hf";
    else if(f===by(".gguf")){
      format="gguf";
      if(header.byteLength<24||header.getUint32(0)!==0x47475546||![2,3].includes(header.getUint32(4,true))||!header.getBigUint64(8,true)||!header.getBigUint64(16,true)||f.size<24+24*Number(header.getBigUint64(8,true))+12*Number(header.getBigUint64(16,true)))fail(t("GGUF 文件头无效或数据不完整。","Invalid or incomplete GGUF header."));
      if(/-\d{5}-of-\d{5}\.gguf$/i.test(f.name))fail(t("请先合并 GGUF 分片。","Merge the GGUF shards first."));
      sub="GGUF v"+header.getUint32(4,true);
    }else if(f===by(".rkllm")){
      if(f.size<4096||/^(?:version https:\/\/git-lfs|GGUF|<!doctype|<html)/i.test((await f.slice(0,128).text()).trimStart()))fail(t("请选择完整的 RKLLM 模型。","Select a complete RKLLM model."));
      format="rkllm";sub=t("RKLLM · 需厂商工具复核","RKLLM · vendor check required");
    }else{
      format="hf";
      const n=header.byteLength>8?Number(header.getBigUint64(0,true)):0;
      if(n<=2||n>16*1024*1024||n+8>=f.size)fail(t("Safetensors 文件头不完整或超过 16 MiB。","Invalid Safetensors header or over 16 MiB."));
      const tensors=JSON.parse(await f.slice(8,n+8).text());
      if(!Object.values(tensors).some(v=>Array.isArray(v?.shape)&&Array.isArray(v.data_offsets)&&v.data_offsets[1]<=f.size-8-n))fail(t("未识别到有效张量。","No valid tensors found."));
      sub=sub||"Safetensors";
    }
    if(rev!==ticket)return;
    const match=selected.routes.find(r=>Routes[r].files.includes(format));
    if(!match)fail(t("该设备没有适用的模型格式，请更换文件或切换设备。","No compatible route for this format. Try a different file or board."));
    if(!Routes[backend].files.includes(format))backend=match;
    if(cfg&&((backend==="rknn"&&(cfg.model_type!=="llama"||cfg.hidden_size!==576))||
      (backend==="x_cube_ai"&&(cfg.model_type!=="gpt_neox"||cfg.hidden_size!==512))||
      (backend==="cann"&&(cfg.model_type!=="llama"||cfg.hidden_size!==576||cfg.num_hidden_layers!==30||cfg.num_attention_heads!==9||cfg.num_key_value_heads!==3||cfg.vocab_size!==49152||cfg.intermediate_size!==1536||cfg.hidden_act!=="silu"||cfg.tie_word_embeddings!==true||cfg.attention_bias||cfg.mlp_bias||cfg.rope_interleaved||cfg.rope_scaling))))fail(t("模型配置与当前后端不匹配，请核对上方的适配说明。","Model configuration does not match the selected backend."));
    if(/[\p{Cc}\p{Cf}\u2028\u2029]/u.test(name))fail(t("文件名中包含不可见字符，请先重命名。","Rename the file to remove invisible characters."));
    model={name,format,sub:sub+" · "+human(f.size),local:true};error="";
  }catch(e){if(rev!==ticket)return;model=null;error=e instanceof SyntaxError?t("无法读取 JSON 文件头。","Malformed JSON header."):e.message}
  studio();
}
function sample(){
  model={name:backend==="x_cube_ai"?"Pythia-70M":backend==="cmake"||backend==="cuda"?"SmolLM2-135M-Instruct.Q4_0.gguf":["tpu_mlir","nncase","nvt_ai2"].includes(backend)?"Tiny GPT-2":backend==="rkllm"?"Qwen2.5-0.5B-Instruct":"SmolLM2-135M-Instruct",format:Routes[backend].files[0],local:false};
}
function studio(){
  const b=selected,r=Routes[backend];
  const files=r.files.map(x=>typeNames()[x]).join(" / ");
  const flow=[
    [t("设备检查","Device check"),b.port+" · "+b.name],
    [t("模型准备","Prepare model"),model?model.name:files],
    [t("编译与导出","Build & export"),backend==="rkllm"&&model?.format==="rkllm"?t("校验 RKLLM 文件","Verify RKLLM"):r.label+" → "+r.artifact],
    [t("推理与分析","Run & profile"),r.runtime]
  ];
  view.innerHTML=`<section class="container page"><a class="link back" href="#boards">${icon("back",16)} ${t("更换硬件","Change board")}</a>
    <div class="workspace"><div class="panel setup"><div class="chosen"><div><small>${t("目标硬件","Target device")}   /   ${b.port}</small><h1>${b.name}</h1><a href="#credits" class="photoBy">${t("图示","Pictured")} · ${esc(Photos[b.id].title)}</a></div>${hardwarePhoto(b)}</div>
    <h3>${t("选择执行后端","Choose a backend")}</h3><div class="routes">${b.routes.map(key=>`<button data-route="${key}" aria-pressed="${key===backend}">${Routes[key].type} · ${Routes[key].label}</button>`).join("")}</div>
    <p class="note">${r.experimental?`<b>${t("实验支持","Experimental")}</b> · `:""}${t(...r.note)}</p>
    <div class="sectionHead"><h3>${t("导入模型","Add a model")}</h3><button id="sample" class="link">${t("用示例规划","Try an example")}</button></div>
    ${model?`<div class="loaded">${icon("file",22)}<div><strong>${esc(model.name)}</strong><small>${model.local?esc(model.sub):t("示例配置 · 不含权重","Example only · no weights")}</small></div><button id="clear" class="link">${t("更换","Change")}</button></div>`:""}
    <div ${model?"hidden":""}>${dropZone(t("拖入文件，或点击选择","Drop files or click to browse"),r.files.map(x=>x==="hf"?"config.json · .safetensors":"."+x).join(" · "),".safetensors,.json,.gguf,.rkllm","model")}</div>
    <p class="privacy">${icon("shield",16)} ${t("仅在浏览器内读取文件头与配置，模型不会上传。","Only headers and config are read locally. No uploads.")}</p></div>
    <div class="panel plan"><div class="sectionHead"><h2>${t("部署计划","Deployment plan")}</h2><span class="badge">${t("预览","Preview")}</span></div>
    <ol class="steps">${flow.map(([k,v],i)=>`<li><span>0${i+1}</span><div><strong>${k}</strong><p>${esc(v)}</p></div></li>`).join("")}</ol>
    <h4>${t("请准备","Prerequisites")}</h4><div class="tags">${r.needs.filter(n=>!(model?.format==="rkllm"&&n.includes("WSL"))).map(n=>`<span>${n}</span>`).join("")}</div>
    <button class="btn primary" id="savePlan" ${model?"":"disabled"}>${icon("download")} ${t("下载 Studio 部署计划","Download Studio plan")}</button>
    <p class="note">${t("在桌面版 NLM Studio 导入 .nlmplan 计划，再选择本机权重。编译和连接板卡前会请你确认。","Import the .nlmplan file in NLM Studio and select local weights. Confirm before building or connecting.")} <a class="link" href="#guide">${t("查看步骤","See steps")}</a></p>
    </div></div></section>`;
  connectDrop(pickModel);
  document.querySelectorAll("[data-route]").forEach(btn=>btn.onclick=()=>{if(btn.dataset.route!==backend){ticket++;backend=btn.dataset.route;model=null;error="";studio()}});
  $("#sample").onclick=()=>{ticket++;error="";sample();studio()};
  if(model)$("#clear").onclick=()=>{model=null;error="";studio()};
  $("#savePlan").onclick=()=>{
    if(!model)return;
    download("NLM-Studio-"+b.id+".nlmplan",JSON.stringify({schema:"nlm.studio.plan.v1",target:b.id,backend,format:model.format,model:Array.from(model.name).slice(0,128).join(""),example:!model.local},null,2));
    notify(t("请把 .nlmplan 拖到桌面版 Studio。","Drop the .nlmplan file into NLM Studio."));
  };
}
