"use strict";
// Guides only. The desktop runtime revalidates every device, SDK and input.
const Targets = [
  ["rk3588","Rockchip RK3588","RK3588","Rockchip","SSH",["#063e54","#199698"],["rkllm","cmake"]],
  ["orangepi-aipro","Orange Pi AIpro","Ascend","昇腾 310B","SSH",["#152968","#336ecc"],["cann","cmake"]],
  ["rv1106g3","Luckfox RV1106G3","RV1106","Rockchip","ADB",["#312942","#5f6677"],["rknn"]],
  ["stm32n6","STM32N6","STM32","STM32N647","J-Link",["#1e4781","#00aabf"],["x_cube_ai"]],
  ["jetson-orin","Jetson Orin","Orin","NVIDIA","SSH",["#122715","#89ae38"],["cuda"]],
  ["raspberry-pi-5","Raspberry Pi 5","BCM2712","Raspberry Pi","SSH",["#14653e","#50b16a"],["cmake"]],
  ["milkv-duo","Milk-V Duo","CV1800B","CV1800B","SSH",["#21375f","#6d93d5"],["tpu_mlir"]],
  ["licheerv-nano","LicheeRV Nano","SG2002","SG2002","SSH",["#282132","#524f6a"],["tpu_mlir"]],
  ["k230d","Kendryte K230D","K230D","Kendryte","SSH",["#2e2853","#7e6f9f"],["nncase"]],
  ["nt98566","Novatek NT98566","Novatek","Novatek","SSH",["#214056","#3b7287"],["nvt_ai2"]],
  ["jetson-nano","Jetson Nano","Nano","NVIDIA","SSH",["#0d3029","#4f9451"],["cmake"]],
  ["rv1106g2","Rockchip RV1106G2","RV1106","Rockchip","ADB",["#224056","#518893"],["rknn"]]
].map(([id,name,mark,family,port,color,routes])=>({id,name,mark,family,port,color,routes}));
const Routes = {
  rkllm:{type:"NPU",label:"RKLLM",files:["hf","rkllm"],artifact:".rkllm",runtime:"RKLLM Runtime",
    needs:["WSL · RKLLM-Toolkit","RKLLM 1.3.1 · rkllm.h","librkllmrt.so","C++17"],note:["原始权重需用 Rockchip 工具链转换。已有 RKLLM 文件可跳过转换。","Convert source weights with Rockchip tools or supply a prebuilt RKLLM file."],experimental:true},
  cann:{type:"NPU",label:"CANN / ATC",files:["hf"],artifact:"ONNX → .om",runtime:"CANN · ais_bench",
    needs:["HF Python · ONNX","ATC · Ascend 310B","ais_bench · aclruntime","NumPy · tokenizers"],note:["仅支持 Orange Pi AIpro 昇腾 310B 与 SmolLM2-135M-Instruct。静态上下文共 96 个 token，每步重新计算。","For the Ascend 310B AIpro and SmolLM2-135M-Instruct. The static 96-token context is recomputed every step."],experimental:true},
  rknn:{type:"NPU",label:"RKNN-Toolkit2",files:["hf"],artifact:".rknn + ARM",runtime:"NLM + RKNN Runtime",
    needs:["ADB","WSL · RKNN-Toolkit2 1.6.0","Rockchip GCC · RKNN_API · SMOLC"],note:["适配 SmolLM2-135M-Instruct。先测量本板 CPU、NPU 与内存预算，再选择子图。","Use SmolLM2-135M-Instruct. Probe CPU, NPU and memory budgets on this board before partitioning."]},
  x_cube_ai:{type:"NPU",label:"ST Edge AI",files:["hf"],artifact:"ELF + .nlmassets",runtime:"NLM + Neural-ART",
    needs:["ATK STM32N647 · N6 BSP","ST Edge AI · GCC","Keil / CubeIDE · J-Link"],note:["使用指定版本的 Pythia-70M。可先编译固件，部署时再接探针和应用串口。","Use the pinned Pythia-70M checkpoint. Build offline, then connect J-Link and the application UART."]},
  cmake:{type:"CPU",label:"CMake",files:["gguf","hf"],artifact:"GGUF + nlm-run",runtime:"llama.cpp · ARM64",
    needs:["64-bit Linux","CMake · C++17","OpenSSH · SCP"],note:["使用单文件 GGUF，或用本机 HF Python 将原始权重转换为 Q8_0。此路径使用 ARM CPU。","Use a single GGUF, or convert source weights to Q8_0 with HF Python. This route runs on the ARM CPU."]},
  cuda:{type:"GPU",label:"JetPack CUDA",files:["gguf","hf"],artifact:"GGUF + nlm-run",runtime:"llama.cpp · CUDA",
    needs:["JetPack · nvcc","CMake ≥ 3.18","OpenSSH · SCP"],note:["支持 Orin Nano、NX 与 AGX。缺少 CUDA 工具链时停止构建。","For Orin Nano, NX and AGX. Requires the CUDA toolkit on the target."]},
  tpu_mlir:{type:"NPU",label:"TPU-MLIR",files:["hf"],artifact:".cvimodel",runtime:"NLM + CVI Runtime",
    needs:["HF Python · ONNX","WSL · TPU-MLIR","libcviruntime.so"],note:["使用参考契约或导入实测契约，生成 ONNX 子图。建议先验证小型 GPT-2 模型的内存需求。","Lower ONNX subgraphs with a reference or measured profile. Start with a small GPT-2 and check available RAM."]},
  nncase:{type:"NPU",label:"nncase",files:["hf"],artifact:".kmodel",runtime:"NLM + nncaseruntime",
    needs:["HF Python · ONNX","WSL · nncase + KPU","Linux · nncaseruntime"],note:["需要提供与编译器匹配的 Linux 运行时绑定。请核对固件。","Use a Linux runtime binding that matches your compiler. Check board firmware first."]},
  nvt_ai2:{type:"NPU",label:"Nvt AI2",files:["hf"],artifact:"ONNX → AI2",runtime:"NLM + Nvt adapter",
    needs:["NVT_BUILD","NVT_ADAPTER","Nvt AI2 SDK"],note:["需要设备方提供的 AI2 SDK 与运行时绑定。缺少时只能导出 ONNX。","Requires the vendor SDK and runtime adapter. Without these, export stops at ONNX."],experimental:true}
};
