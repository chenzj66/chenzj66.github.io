// Render local Studio reports without uploading or persisting their content.
"use strict";
function demoReport(){
  return {model:"SmolLM2-135M-Instruct",board:t("示例设备","Sample device"),rows:[
    {prefill_ms:620,decode_tok_s:9.6,decode_avg_ms:104.17,ttft_ms:810,generated:16,peak_rss_kib:114688},
    {prefill_ms:450,decode_tok_s:10.1,decode_avg_ms:99.01,ttft_ms:645,generated:22,peak_rss_kib:117760},
    {prefill_ms:510,decode_tok_s:9.8,decode_avg_ms:102.04,ttft_ms:680,generated:12,peak_rss_kib:120832},
    {prefill_ms:340,decode_tok_s:10.4,decode_avg_ms:96.15,ttft_ms:510,generated:16,peak_rss_kib:115712},
    {prefill_ms:465,decode_tok_s:10.2,decode_avg_ms:98.04,ttft_ms:650,generated:18,peak_rss_kib:115712}
  ],components:[{name:"FFN",total_ms:3480},{name:"QKV",total_ms:2440},{name:"LM head",total_ms:1176},{name:"Attention",total_ms:749}]};
}
const metrics=()=>[
  ["decode_tok_s",t("解码吞吐","Throughput"),"tok/s",2],["ttft_ms",t("首 token 延迟","First token"),"ms",1],
  ["prefill_ms",t("预填充","Prefill"),"ms",1],["decode_avg_ms",t("单步解码","Per-token decode"),"ms",2],
  ["peak_rss_kib",t("进程峰值内存","Peak RSS"),"MiB",1],["generated",t("生成长度","Output length"),"tokens",0],
  ["npu_calls_per_decode",t("每步 NPU 调用","NPU calls / step"),t("次","calls"),0]
];
const valid=n=>typeof n==="number"&&isFinite(n)&&n>=0&&n<1e15;
const number=(row,key)=>!valid(row[key])?null:key==="peak_rss_kib"?row[key]/1024:row[key];
const formatValue=(row,m)=>number(row,m[0])?.toFixed(m[3])??"—";
async function openReport(files){
  const rev=++ticket;
  try{
    if(files.length!==1||files[0].size>8*1024**2)throw Error(t("请选取一份不超过 8 MiB 的 JSON 报告。","Select one JSON report up to 8 MiB."));
    const data=JSON.parse(await files[0].text());
    if(!Array.isArray(data?.rows)||!data.rows.length||data.rows.length>10000||!data.rows.every(r=>r&&metrics().some(m=>valid(r[m[0]]))))throw Error(t("需要 Studio 导出的 JSON 报告，包含有效 rows 指标。","A Studio report with numeric rows is required."));
    if(rev!==ticket)return;
    report={model:typeof data.model==="string"?data.model.slice(0,128):"NLM",board:typeof data.platform==="string"?data.platform.slice(0,60):t("本地报告","Local report"),
      rows:data.rows,components:Array.isArray(data.components)?data.components.filter(c=>valid(c?.total_ms)&&typeof c?.name==="string").slice(0,64):[]};
    example=false;activeRow=0;error="";
  }catch(e){if(rev!==ticket)return;error=e instanceof SyntaxError?t("JSON 解析失败。请从 Studio 重新导出。","Invalid JSON. Re-export the report from Studio."):e.message}
  profile();
}
function profile(){
  const d=example?demoReport():report;
  const r=d.rows[activeRow],col=metrics().filter(m=>d.rows.some(row=>valid(row[m[0]])));
  const bars=[...d.components].sort((a,b)=>b.total_ms-a.total_ms);
  const compare=(name,value,max,unit)=>`<div class="progress"><div><span>${esc(name)}</span><strong>${value.toLocaleString(en?"en-US":"zh-CN",{maximumFractionDigits:2})} ${unit}</strong></div><div class="track"><div style="width:${(100*value/(max||1)).toFixed(2)}%"></div></div></div>`;
  const timings=[["setup_ms",t("模型初始化","Setup")],["tokenize_ms",t("分词","Tokenization")],["prefill_ms",t("预填充","Prefill")],["decode_ms",t("解码","Decode")]].filter(([key])=>valid(r[key]));
  const max=Math.max(...timings.map(([key])=>r[key]));
  view.innerHTML=`<section class="container page">
    ${title(t("性能分析","Profile explorer"),t("导入 Studio 的 JSON 报告，查看每次回答的计时和资源占用。","Inspect timings and resource use from an NLM Studio JSON report."),"NLM PROFILE")}
    <div class="profileHead"><div>${dropZone(t("拖入报告或选择 JSON 文件","Drop a report or choose JSON"),t("在本机分析 · 上限 8 MiB","Local only · up to 8 MiB"),".json","report")}</div>
    <div class="panel summary"><div class="sectionHead"><span class="badge">${example?t("演示数据 · 非实板成绩","Sample data · illustrative only"):t("本地导入","Imported locally")}</span>
    ${!example?`<button class="link" id="reset">${t("清除报告","Clear report")}</button>`:""}</div>
    <h2>${esc(d.model)}</h2><p>${esc(d.board)} · ${d.rows.length} ${t("次响应","responses")}</p></div></div>
    <div class="sectionHead measure"><h2>${t("测量概览","Measurements")}</h2>
    <select id="response" aria-label="${t("选择响应","Select response")}">${d.rows.map((row,i)=>`<option value="${i}" ${i===activeRow?"selected":""}>${t("响应","Response")} ${i+1}</option>`).join("")}</select></div>
    <div class="readings">${col.map(m=>`<div class="reading"><small>${m[1]}</small><div>${formatValue(r,m)} <span>${m[2]}</span></div></div>`).join("")}</div>
    <div class="graphs"><div class="panel"><div class="sectionHead"><h3>${d.rows.length>1?t("逐次响应","By response"):t("响应耗时","Response timing")}</h3>
      ${d.rows.length>1?`<select id="metric" aria-label="${t("指标","Metric")}">${col.map((m,i)=>`<option value="${i}">${m[1]}</option>`).join("")}</select>`:""}</div>
      <div id="plot">${timings.map(([k,name])=>compare(name,r[k],max,"ms")).join("")||t("未记录分阶段计时。","No phase timings recorded.")}</div></div>
      <div class="panel"><h3>${t("组件累计耗时","Total component time")}</h3>${bars.map(c=>compare(c.name.slice(0,64),c.total_ms,bars[0].total_ms,"ms")).join("")||`<p class="note">${t("报告未提供组件耗时。","This report contains no component timings.")}</p>`}</div>
    </div><div class="sectionHead measure"><p class="aside">${t("只导出数字指标，不包含提示词、回答或板卡地址。","Only numeric metrics are exported. Prompts, outputs and addresses stay private.")}</p><button id="csv" class="btn outline">${icon("download")} CSV</button></div></section>`;
  connectDrop(openReport);
  if($("#reset"))$("#reset").onclick=()=>{ticket++;example=true;activeRow=0;report=null;error="";profile()};
  $("#response").onchange=e=>{let k=$("#metric")?.value;activeRow=Number(e.target.value);profile();if(k){$("#metric").value=k;$("#metric").onchange()}};
  if($("#metric")){
    const redraw=()=>{
      let m=col[Number($("#metric").value)],all=d.rows.map(row=>number(row,m[0])),peak=Math.max(...all.filter(valid),.01);
      const n=Math.min(40,all.length),start=Math.max(0,Math.min(activeRow-19,all.length-n));
      $("#plot").innerHTML=`<div class="plot">${all.slice(start,start+n).map((v,i)=>`<button data-row="${i+start}" class="${activeRow===i+start?"active":""}" aria-label="${i+start+1} · ${v?.toFixed(m[3])??"—"} ${m[2]}" title="${v?.toFixed(m[3])??"—"} ${m[2]}"><i style="height:${100*(v||0)/peak}%"></i><small>${n<12||i%5===0||i+start===activeRow?i+start+1:""}</small></button>`).join("")}</div>`;
      document.querySelectorAll("[data-row]").forEach(btn=>btn.onclick=()=>{$("#response").value=btn.dataset.row;$("#response").dispatchEvent(new Event("change"))});
    };
    $("#metric").onchange=redraw;redraw();
  }
  $("#csv").onclick=()=>{
    const keys=col.map(m=>m[0]);
    const data=[["response",...keys],...d.rows.map((row,i)=>[i+1,...keys.map(k=>valid(row[k])?row[k]:"")])];
    download(example?"nlm-studio-example.csv":"nlm-studio-profile.csv",data.map(a=>a.join(",")).join("\r\n"),"text/csv");
  };
}
