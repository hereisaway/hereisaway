<div align="center">

# Zijun Li <sub>(@hereisaway)</sub>

**AI Infra · 推理框架 · 算子优化 · 投机解码 · 昇腾 / CUDA 双后端**

<a href="mailto:3335126979@qq.com"><img src="https://img.shields.io/badge/3335126979%40qq.com-EA4335?style=flat-square&logo=gmail&logoColor=white"></a>
<a href="https://github.com/hereisaway"><img src="https://img.shields.io/badge/hereisaway-181717?style=flat-square&logo=github&logoColor=white"></a>

<br/><br/>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/stats-dark.svg">
  <img alt="GitHub stats for @hereisaway" src="assets/stats-light.svg" width="860">
</picture>

<br/>
<sub>Stats auto-refreshed daily by <a href=".github/workflows/stats.yml">GitHub Actions</a> · data from the GitHub GraphQL API</sub>

</div>

---

### 👋 关于

- 💬 专注 **AI Infra / 大模型推理**，擅长 **昇腾 NPU** 与 **CUDA** 双后端的高性能算子与推理框架适配
- 🛠 Python · C++ · CUDA · Rust
- 🌱 活跃贡献于 vLLM / SGLang / RL-Kernel / AReaL / ASpec / pegainfer

### 🎯 主要方向

| 🧩 推理框架 | ⚡ 算子优化 |
| :--- | :--- |
| vLLM · vLLM-Ascend · SGLang · pegainfer | 融合算子 · FlashAttention · GEMM · 确定性 / batch-invariant |

| 🎯 投机解码 | 🧱 AI Infra |
| :--- | :--- |
| draft 模型训练 · decode 接受率优化 | RL 后训练 · 算子级 train/infer 一致性 |

### 🚀 Current Contributions

<table>
  <thead>
    <tr><th width="22%">Project</th><th width="24%">Area</th><th width="54%">About</th></tr>
  </thead>
  <tbody>
    <tr><td><a href="https://github.com/RL-Align/RL-Kernel">RL-Kernel</a></td><td>算子优化 · AI Infra</td><td>确定性 / batch-invariant GEMM，RoPE / MLA 算子，多卡 backend 缓存</td></tr>
    <tr><td><a href="https://github.com/vllm-project/vllm-ascend">vLLM-Ascend</a></td><td>推理框架 · 昇腾适配</td><td>MiniCPM5 等模型在昇腾上的支持与 NPU recipe</td></tr>
    <tr><td><a href="https://github.com/vllm-project/vllm-omni">vLLM-Omni</a></td><td>推理框架 · 算子优化</td><td>融合 SwiGLU + Triton MoT RMSNorm，BAGEL 昇腾 recipe</td></tr>
    <tr><td><a href="https://github.com/sgl-project/sglang-omni">SGLang-Omni</a></td><td>推理框架 · 昇腾</td><td>Nemotron 3.5 ASR encoder 图捕获（Ascend）</td></tr>
    <tr><td><a href="https://github.com/pegainfer-project/pegainfer">pegainfer</a></td><td>推理框架 · 算子优化</td><td>融合 QKV norm/rope/cache + 批量 paged NZ attention（昇腾）</td></tr>
    <tr><td><a href="https://github.com/areal-project/AReaL">AReaL</a></td><td>算子优化</td><td>分组 FP8 GEMM、tree_attn flash-decoding、fused packed attention</td></tr>
    <tr><td><a href="https://github.com/inclusionAI/ASpec">ASpec</a></td><td>投机解码</td><td>draft 训练、decode 接受率、MTP 融合</td></tr>
  </tbody>
</table>
