#!/bin/bash
# 一起牛 后台管理 V3 原型 — 启动本地服务器
cd "$(dirname "$0")"
echo "==========================================="
echo "  一起牛 · 后台管理 V3 原型"
echo "==========================================="
echo ""
echo "启动本地服务器..."
echo ""
# Try Python 3 first, fall back to Python 2
if command -v python3 &> /dev/null; then
  python3 -m http.server 8080
elif command -v python &> /dev/null; then
  python -m http.server 8080
else
  echo "错误: 未找到 Python，请先安装 Python 3"
  echo "下载地址: https://www.python.org/downloads/"
  exit 1
fi
