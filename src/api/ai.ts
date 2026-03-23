// AI助手API服务
import request from '@/utils/request';

// DeepSeek API配置
const DEEPSEEK_API_URL = 'https://api.deepseek.com/v1/chat/completions';
const DEEPSEEK_API_KEY = 'sk-7ed1dd03305d4045ab66559dead9c8a4';

// 智能助手请求参数
export interface AIAssistantRequest {
  problemTitle: string;
  problemDescription: string;
  userCode: string;
  language: string;
  errorMessage: string;
  status: string;
  passedCases: number;
  totalCases: number;
  executionTime?: number;
  memoryUsed?: number;
}

// 智能助手响应
export interface AIAssistantResponse {
  analysis: string;
  suggestions: string[];
  codeReview: string;
  optimizationTips: string[];
}

/**
 * 调用DeepSeek AI助手分析代码（流式输出）
 */
export async function* getAIAssistantAnalysisStream(params: AIAssistantRequest): AsyncGenerator<string, void, unknown> {
  const prompt = buildAnalysisPrompt(params);
  
  try {
    const response = await fetch(DEEPSEEK_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'deepseek-coder',
        messages: [
          {
            role: 'system',
            content: '你是一个专业的编程导师，擅长快速分析代码问题。请用中文回答，输出要简洁高效，使用Markdown格式：\n\n## 错误分析\n[简要分析错误原因，1-2句话]\n\n## 改进建议\n- [具体修改建议，每个1行]\n- [代码示例]\n\n## 代码审查\n[关键问题，2-3句话]\n\n## 优化建议\n- [性能优化，1行]\n- [结构优化，1行]\n\n要求：\n1. 每个部分不超过3-4句话\n2. 使用**粗体**强调重点\n3. 代码用`行内代码`或```代码块```\n4. 避免冗长解释，直接给出解决方案'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 2000,
        stream: true
      })
    });

    if (!response.ok) {
      throw new Error(`DeepSeek API错误: ${response.status}`);
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('无法读取响应流');
    }

    const decoder = new TextDecoder();
    let buffer = '';

    try {
      while (true) {
        const { done, value } = await reader.read();
        
        if (done) break;
        
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') {
              return;
            }
            
            try {
              const parsed = JSON.parse(data);
              const content = parsed.choices?.[0]?.delta?.content;
              if (content) {
                yield content;
              }
            } catch (e) {
              // 忽略解析错误，继续处理下一行
            }
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
  } catch (error) {
    console.error('AI助手调用失败:', error);
    throw new Error('AI助手暂时不可用，请稍后再试');
  }
}

/**
 * 调用DeepSeek AI助手分析代码（兼容旧版本）
 */
export async function getAIAssistantAnalysis(params: AIAssistantRequest): Promise<AIAssistantResponse> {
  const prompt = buildAnalysisPrompt(params);
  
  try {
    const response = await fetch(DEEPSEEK_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'deepseek-coder',
        messages: [
          {
            role: 'system',
            content: '你是一个专业的编程导师和代码审查专家，擅长分析代码错误并提供改进建议。请用中文回答。'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 2000
      })
    });

    if (!response.ok) {
      throw new Error(`DeepSeek API错误: ${response.status}`);
    }

    const data = await response.json();
    const aiResponse = data.choices[0].message.content;
    
    return parseAIResponse(aiResponse);
  } catch (error) {
    console.error('AI助手调用失败:', error);
    throw new Error('AI助手暂时不可用，请稍后再试');
  }
}

/**
 * 构建分析提示词
 */
function buildAnalysisPrompt(params: AIAssistantRequest): string {
  return `
请分析以下编程题目的提交记录，并提供详细的错误分析和改进建议：

## 题目信息
**题目名称**: ${params.problemTitle}
**题目描述**: ${params.problemDescription}

## 提交信息
**编程语言**: ${params.language}
**评测状态**: ${params.status}
**通过用例**: ${params.passedCases}/${params.totalCases}
${params.executionTime ? `**执行时间**: ${params.executionTime}ms` : ''}
${params.memoryUsed ? `**内存使用**: ${params.memoryUsed}MB` : ''}

## 用户代码
\`\`\`${params.language.toLowerCase()}
${params.userCode}
\`\`\`

## 错误信息
${params.errorMessage}

## 请提供以下分析：

### 1. 错误分析
详细分析代码中的错误原因，包括：
- 逻辑错误
- 语法错误
- 算法问题
- 边界条件处理
- 数据类型问题

### 2. 改进建议
提供具体的代码修改建议：
- 指出需要修改的具体位置
- 提供修改后的代码片段
- 解释修改的原因

### 3. 代码审查
从代码质量角度进行审查：
- 代码结构和可读性
- 变量命名
- 注释完整性
- 最佳实践建议

### 4. 优化建议
提供性能优化建议：
- 时间复杂度优化
- 空间复杂度优化
- 代码简化建议

请用清晰的中文回答，并提供具体的代码示例。
`;
}

/**
 * 解析AI响应
 */
function parseAIResponse(response: string): AIAssistantResponse {
  // 简单的解析逻辑，可以根据实际返回格式调整
  const lines = response.split('\n');
  
  let analysis = '';
  let suggestions: string[] = [];
  let codeReview = '';
  let optimizationTips: string[] = [];
  
  let currentSection = '';
  
  for (const line of lines) {
    const trimmedLine = line.trim();
    
    if (trimmedLine.includes('错误分析') || trimmedLine.includes('## 1')) {
      currentSection = 'analysis';
      continue;
    } else if (trimmedLine.includes('改进建议') || trimmedLine.includes('## 2')) {
      currentSection = 'suggestions';
      continue;
    } else if (trimmedLine.includes('代码审查') || trimmedLine.includes('## 3')) {
      currentSection = 'codeReview';
      continue;
    } else if (trimmedLine.includes('优化建议') || trimmedLine.includes('## 4')) {
      currentSection = 'optimization';
      continue;
    }
    
    if (trimmedLine && !trimmedLine.startsWith('#')) {
      switch (currentSection) {
        case 'analysis':
          analysis += trimmedLine + '\n';
          break;
        case 'suggestions':
          if (trimmedLine.startsWith('-') || trimmedLine.startsWith('•')) {
            suggestions.push(trimmedLine.substring(1).trim());
          } else {
            suggestions.push(trimmedLine);
          }
          break;
        case 'codeReview':
          codeReview += trimmedLine + '\n';
          break;
        case 'optimization':
          if (trimmedLine.startsWith('-') || trimmedLine.startsWith('•')) {
            optimizationTips.push(trimmedLine.substring(1).trim());
          } else {
            optimizationTips.push(trimmedLine);
          }
          break;
      }
    }
  }
  
  return {
    analysis: analysis.trim(),
    suggestions: suggestions.filter(s => s.trim()),
    codeReview: codeReview.trim(),
    optimizationTips: optimizationTips.filter(t => t.trim())
  };
}
