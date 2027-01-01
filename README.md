<h1 align="center">你好，我是 Zijun Li 👋</h1>
<h3 align="center">AI Infra · 推理框架 · 算子优化 · 投机解码 · 昇腾 NPU</h3>

<p align="center">
  <a href="mailto:3335126979@qq.com"><img src="https://img.shields.io/badge/Email-3335126979%40qq.com-blue?logo=gmail&logoColor=white"></a>
  <a href="https://github.com/hereisaway"><img src="https://img.shields.io/badge/GitHub-hereisaway-181717?logo=github"></a>
</p>

---

### 🧭 我关注的方向

- **推理框架**：vLLM / vLLM-Ascend / vLLM-Omni / SGLang-Omni / pegainfer
- **算子优化**：融合算子、确定性 / batch-invariant、FlashAttention / GEMM，覆盖 **昇腾 NPU** 与 **CUDA** 双后端
- **投机解码**：draft 模型训练与 decode 接受率优化（ASpec / pegainfer）
- **AI Infra**：RL 后训练基础设施，追求算子级 train/infer 一致性（RL-Kernel）

### 🛠 技术栈

<p>
  <img src="https://skillicons.dev/icons?i=python,pytorch,cpp,cuda,git,linux,docker,cmake" />
</p>

---

### 🚀 代表性贡献（进行中的 PR）

#### 投机解码

- `inclusionAI/ASpec` [#96](https://github.com/inclusionAI/ASpec/pull/96) — 原生 decode 接受统计与 canonical anchors
- `inclusionAI/ASpec` [#102](https://github.com/inclusionAI/ASpec/pull/102) — 跳过多余 checkpoint，融合 selected CE（MTP）
- `hereisaway/pegainfer` [#2](https://github.com/hereisaway/pegainfer/pull/2) — 同族 draft 模型的贪心投机解码

#### 算子优化

- `RL-Align/RL-Kernel` [#1310](https://github.com/RL-Align/RL-Kernel/pull/1310) — **[昇腾]** Cube `det_gemm`，确定性 GEMM 与超过 32768 的 reduction
- `RL-Align/RL-Kernel` [#1078](https://github.com/RL-Align/RL-Kernel/pull/1078) — `det_gemm` 可选 Tensor-Core 路径（SM90/SM100/SM120）
- `RL-Align/RL-Kernel` [#1076](https://github.com/RL-Align/RL-Kernel/pull/1076) — CUDA rotate-half RoPE 算子（SM90/SM120）
- `RL-Align/RL-Kernel` [#1084](https://github.com/RL-Align/RL-Kernel/pull/1084) — 启用 batch-invariant 的 embedding / lm_head 算子
- `RL-Align/RL-Kernel` [#1683](https://github.com/RL-Align/RL-Kernel/pull/1683) — GLM-5.4 `mla_rope`：低秩 Q/KV norm + 192+64 交错 RoPE
- `vllm-project/vllm-omni` [#12057](https://github.com/vllm-project/vllm-omni/pull/12057) — 融合 SwiGLU + Triton MoT RMSNorm（**昇腾 NPU**）
- `areal-project/AReaL` [#2127](https://github.com/areal-project/AReaL/pull/2127) — 分组 blockwise FP8 GEMM + 惰性权重缓存
- `areal-project/AReaL` [#2126](https://github.com/areal-project/AReaL/pull/2126) — `tree_attn` split-K flash-decoding

#### 推理框架

- `pegainfer-project/pegainfer` [#1328](https://github.com/pegainfer-project/pegainfer/pull/1328) — **[昇腾]** 融合 QKV norm/rope/cache + 批量 paged NZ attention
- `pegainfer-project/pegainfer` [#1295](https://github.com/pegainfer-project/pegainfer/pull/1295) — M1 运行时优化
- `sgl-project/sglang-omni` [#5013](https://github.com/sgl-project/sglang-omni/pull/5013) — **[昇腾 NPU]** Nemotron 3.5 ASR encoder 图捕获
- `vllm-project/vllm-ascend` [#24790](https://github.com/vllm-project/vllm-ascend/pull/24790) — 在**昇腾**上支持 MiniCPM5-1B/2B
- `vllm-project/vllm-omni` [#12031](https://github.com/vllm-project/vllm-omni/pull/12031) — BAGEL-7B-MoT 昇腾 NPU recipe

#### AI Infra

- `RL-Align/RL-Kernel` [#1760](https://github.com/RL-Align/RL-Kernel/pull/1760) — 按设备的 backend 实例 / 失效缓存（异构算力多卡）

---

### 📊 GitHub 统计

<p align="center">
  <img height="150" src="https://github-readme-stats.vercel.app/api?username=hereisaway&show_icons=true&theme=tokyonight&hide_border=true&count_private=true" />
  <img height="150" src="https://github-readme-stats.vercel.app/api/top-langs/?username=hereisaway&layout=compact&theme=tokyonight&hide_border=true" />
</p>
