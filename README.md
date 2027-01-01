<h1 align="center">Zijun Li</h1>

<p align="center"><b>AI Infra · Inference Frameworks · Kernel Optimization · Speculative Decoding · Ascend NPU / CUDA</b></p>

<p align="center">
  <a href="mailto:3335126979@qq.com"><img src="https://img.shields.io/badge/Email-3335126979%40qq.com-blue?logo=gmail&logoColor=white" alt="Email"></a>
  <a href="https://github.com/hereisaway"><img src="https://img.shields.io/badge/GitHub-hereisaway-181717?logo=github" alt="GitHub"></a>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/stats-dark.png">
    <img alt="GitHub stats for @hereisaway" src="assets/stats-light.png" width="880">
  </picture>
</p>

<p align="center"><sub>Stats auto-refreshed daily by <a href=".github/workflows/stats.yml">GitHub Actions</a> · data from the GitHub GraphQL API</sub></p>

---

### 👋 About

- 💬 Focused on **AI Infra / LLM inference**, building high-performance kernels and inference-framework adaptations across **Ascend NPU** and **CUDA**
- 🛠 Python · C++ · CUDA · Rust
- 🌱 Active contributor to vLLM / SGLang / RL-Kernel / AReaL / ASpec / pegainfer

### 🎯 Focus Areas

- 🧩 **Inference Frameworks** — vLLM · vLLM-Ascend · SGLang · pegainfer
- ⚡ **Kernel Optimization** — fused kernels · FlashAttention · GEMM · deterministic / batch-invariant (Ascend NPU & CUDA)
- 🎯 **Speculative Decoding** — draft-model training · decode acceptance optimization
- 🧱 **AI Infra** — RL post-training · operator-level train/infer consistency

### 🚀 Current Contributions

<table>
  <thead>
    <tr><th width="22%">Project</th><th width="24%">Area</th><th width="54%">About</th></tr>
  </thead>
  <tbody>
    <tr><td><a href="https://github.com/RL-Align/RL-Kernel">RL-Kernel</a></td><td>Kernel · AI Infra</td><td>Deterministic / batch-invariant GEMM, RoPE / MLA kernels, multi-GPU backend cache</td></tr>
    <tr><td><a href="https://github.com/vllm-project/vllm-ascend">vLLM-Ascend</a></td><td>Inference · Ascend</td><td>Model support on Ascend (MiniCPM5 etc.) and NPU recipes</td></tr>
    <tr><td><a href="https://github.com/vllm-project/vllm-omni">vLLM-Omni</a></td><td>Inference · Kernel</td><td>Fused SwiGLU + Triton MoT RMSNorm, BAGEL Ascend recipe</td></tr>
    <tr><td><a href="https://github.com/sgl-project/sglang-omni">SGLang-Omni</a></td><td>Inference · Ascend</td><td>Nemotron 3.5 ASR encoder graph capture (Ascend)</td></tr>
    <tr><td><a href="https://github.com/pegainfer-project/pegainfer">pegainfer</a></td><td>Inference · Kernel</td><td>Fused QKV norm/rope/cache + batched paged NZ attention (Ascend)</td></tr>
    <tr><td><a href="https://github.com/areal-project/AReaL">AReaL</a></td><td>Kernel</td><td>Grouped FP8 GEMM, tree_attn flash-decoding, fused packed attention</td></tr>
    <tr><td><a href="https://github.com/inclusionAI/ASpec">ASpec</a></td><td>Speculative Decoding</td><td>Draft training, decode acceptance, MTP fusion</td></tr>
  </tbody>
</table>
