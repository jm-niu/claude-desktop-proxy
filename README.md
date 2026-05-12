# Claude DeepSeek Proxy

一个本地 Anthropic 兼容代理，用来解决 Claude Desktop 模型名必须以 `claude` 开头，但 DeepSeek API 只接受官方模型 ID 的问题。

## 工作方式

Claude Desktop 请求：

```json
{ "model": "claude-deepseek-v4-pro" }
```

代理转发给 DeepSeek：

```json
{ "model": "deepseek-v4-pro" }
```

当前映射：

| Claude Desktop 模型名 | DeepSeek 模型名 |
| --- | --- |
| `claude-deepseek-v4-pro` | `deepseek-v4-pro` |
| `claude-deepseek-v4-flash` | `deepseek-v4-flash` |

## 启动

```bash
npm start
```

默认监听：

```text
http://127.0.0.1:8787/anthropic
```

## Claude Desktop 配置

把 `inferenceGatewayBaseUrl` 改成本地代理地址：

```json
{
  "inferenceProvider": "gateway",
  "inferenceGatewayBaseUrl": "http://127.0.0.1:8787/anthropic",
  "inferenceGatewayApiKey": "你的 DeepSeek API Key",
  "inferenceGatewayAuthScheme": "bearer",
  "inferenceModels": [
    {
      "name": "claude-deepseek-v4-pro",
      "supports1m": true
    },
    {
      "name": "claude-deepseek-v4-flash",
      "supports1m": true
    }
  ]
}
```

## 测试

```bash
npm test
```
