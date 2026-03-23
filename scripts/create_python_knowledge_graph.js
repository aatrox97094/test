import axios from 'axios';

// 配置
const BASE_URL = 'http://localhost:8080';
const ADMIN_USERNAME = 'Admin';
const ADMIN_PASSWORD = '123456';

// 图谱数据
const graphData = {
  "nodes": {
    "1": { "name": "Python基础", "description": "Python编程语言的基石" },
    "2": { "name": "数据类型", "description": "程序的最小组成单位，如数字、字符串、布尔值" },
    "3": { "name": "变量", "description": "用于存储数据的容器" },
    "4": { "name": "函数", "description": "用于执行特定任务的命名代码块" },
    "5": { "name": "控制流", "description": "用于在程序中执行逻辑判断的结构" },
    "6": { "name": "数据结构", "description": "用于组织和存储多个数据项的集合" },
    "7": { "name": "数字类型", "description": "基础的数据类型，包含整数、浮点数和复数" },
    "8": { "name": "字符串 (String)", "description": "用于表示文本的数据类型" },
    "9": { "name": "布尔类型 (Boolean)", "description": "只有True和False两个值的类型" },
    "10": { "name": "列表 (List)", "description": "用于将多个值存储在一个有序集合中的数据结构" },
    "11": { "name": "元组 (Tuple)", "description": "与列表相似但不可变的数据结构" },
    "12": { "name": "集合 (Set)", "description": "存储唯一无序元素的集合" },
    "13": { "name": "字典 (Dictionary)", "description": "存储键值对的无序集合" },
    "14": { "name": "条件语句", "description": "if, elif, else" },
    "15": { "name": "循环", "description": "for和while" },
    "16": { "name": "函数定义 (def)", "description": "定义函数的方式" },
    "17": { "name": "函数调用", "description": "执行函数的动作" },
    "18": { "name": "模块与包", "description": "将代码组织成可重用文件的机制" },
    "19": { "name": "异常处理", "description": "用于捕获和处理程序运行时的错误" },
    "20": { "name": "字符串操作", "description": "字符串的常见操作，如切片、拼接、查找" },
    "21": { "name": "列表操作", "description": "列表的常见操作，如添加、删除、修改、排序" },
    "22": { "name": "字典操作", "description": "字典的常见操作，如添加键值对、访问值、删除" },
    "23": { "name": "for循环", "description": "用于遍历序列的循环" },
    "24": { "name": "while循环", "description": "当条件为真时重复执行的循环" },
    "25": { "name": "break", "description": "用于终止整个循环的语句" },
    "26": { "name": "continue", "description": "用于跳过当前循环的剩余部分，进入下一次循环" },
    "27": { "name": "参数 (Parameters)", "description": "用于定义函数时指定输入" },
    "28": { "name": "返回值 (Return Value)", "description": "函数执行后返回的结果" },
    "29": { "name": "赋值", "description": "将一个值赋给一个变量" },
    "30": { "name": "比较运算符", "description": "用于比较两个值是否相等或有大小关系" },
    "31": { "name": "逻辑运算符", "description": "用于组合布尔表达式" },
    "32": { "name": "类型转换", "description": "将一个数据类型转换为另一个" },
    "33": { "name": "文件I/O", "description": "用于处理文件读写的操作" },
    "34": { "name": "import语句", "description": "用于从模块中加载功能" },
    "35": { "name": "try-except语句", "description": "用于捕捉和处理特定类型的错误" },
    "36": { "name": "None类型", "description": "用于表示没有值的特殊类型" },
    "37": { "name": "面向对象编程 (OOP)", "description": "定义对象行为和状态的蓝图" },
    "38": { "name": "类 (Class)", "description": "OOP的基本概念，描述具有相同属性和方法的对象集合" },
    "39": { "name": "对象 (Object)", "description": "类的实例，具有特定的状态和行为" },
    "40": { "name": "构造函数 (__init__)", "description": "用于创建对象的特殊方法" },
    "41": { "name": "继承 (Inheritance)", "description": "类继承另一个类的属性和方法" },
    "42": { "name": "多态 (Polymorphism)", "description": "在不同类中定义相同方法名的能力" },
    "43": { "name": "封装 (Encapsulation)", "description": "将数据和处理数据的方法封装在一起" },
    "44": { "name": "Lambda表达式", "description": "在函数中创建匿名、小型的函数" },
    "45": { "name": "列表推导式", "description": "用于简化创建列表的代码" },
    "46": { "name": "range()", "description": "用于生成一系列数字的函数" },
    "47": { "name": "文件模式", "description": "文件打开模式，如'r', 'w', 'a'" },
    "48": { "name": "finally", "description": "异常处理中无论是否发生错误都执行的代码块" },
    "49": { "name": "raise", "description": "用于手动引发异常" },
    "50": { "name": "作用域 (Scope)", "description": "定义变量可见范围的规则" },
    "51": { "name": "全局与局部作用域", "description": "区分全局和局部变量" },
    "52": { "name": "参数传递", "description": "传递参数的两种方式" },
    "53": { "name": "文件读取", "description": "用于读取文件内容的方法" },
    "54": { "name": "文件写入", "description": "用于向文件写入内容的方法" },
    "55": { "name": "自定义异常", "description": "用于定义新的异常类型" },
    "56": { "name": "可迭代对象 (Iterable)", "description": "列表、元组、字符串等可被循环的对象" },
    "57": { "name": "逻辑判断", "description": "用于判断条件是否成立" },
    "58": { "name": "表达式", "description": "运算符和操作数组成的表达式" },
    "59": { "name": "语句", "description": "编程中的基本语句，包括表达式语句和赋值语句" },
    "60": { "name": "代码块与缩进", "description": "代码块的缩进结构" }
  },
  "relations": [
    { "parent": 1, "child": 2 },
    { "parent": 1, "child": 3 },
    { "parent": 1, "child": 4 },
    { "parent": 1, "child": 5 },
    { "parent": 1, "child": 6 },
    { "parent": 1, "child": 18 },
    { "parent": 1, "child": 19 },
    { "parent": 2, "child": 7 },
    { "parent": 2, "child": 8 },
    { "parent": 2, "child": 9 },
    { "parent": 2, "child": 36 },
    { "parent": 6, "child": 10 },
    { "parent": 6, "child": 11 },
    { "parent": 6, "child": 12 },
    { "parent": 6, "child": 13 },
    { "parent": 5, "child": 14 },
    { "parent": 5, "child": 15 },
    { "parent": 4, "child": 16 },
    { "parent": 4, "child": 17 },
    { "parent": 4, "child": 27 },
    { "parent": 4, "child": 28 },
    { "parent": 8, "child": 20 },
    { "parent": 10, "child": 21 },
    { "parent": 13, "child": 22 },
    { "parent": 15, "child": 23 },
    { "parent": 15, "child": 24 },
    { "parent": 15, "child": 25 },
    { "parent": 15, "child": 26 },
    { "parent": 3, "child": 29 },
    { "parent": 2, "child": 32 },
    { "parent": 5, "child": 30 },
    { "parent": 5, "child": 31 },
    { "parent": 1, "child": 33 },
    { "parent": 18, "child": 34 },
    { "parent": 19, "child": 35 },
    { "parent": 1, "child": 37 },
    { "parent": 37, "child": 38 },
    { "parent": 37, "child": 39 },
    { "parent": 37, "child": 40 },
    { "parent": 37, "child": 41 },
    { "parent": 37, "child": 42 },
    { "parent": 37, "child": 43 },
    { "parent": 4, "child": 44 },
    { "parent": 10, "child": 45 },
    { "parent": 15, "child": 46 },
    { "parent": 33, "child": 47 },
    { "parent": 19, "child": 48 },
    { "parent": 19, "child": 49 },
    { "parent": 4, "child": 50 },
    { "parent": 50, "child": 51 },
    { "parent": 4, "child": 52 },
    { "parent": 33, "child": 53 },
    { "parent": 33, "child": 54 },
    { "parent": 19, "child": 55 },
    { "parent": 15, "child": 56 },
    { "parent": 5, "child": 57 },
    { "parent": 1, "child": 58 },
    { "parent": 58, "child": 59 },
    { "parent": 59, "child": 29 },
    { "parent": 5, "child": 60 },
    { "parent": 1, "child": 60 },
    { "parent": 14, "child": 57 },
    { "parent": 23, "child": 56 },
    { "parent": 17, "child": 27 },
    { "parent": 17, "child": 28 }
  ]
};

// 创建axios实例
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

// 存储用户信息和图谱ID
let userId = null;
let graphId = null;
let nodeIdMap = new Map(); // 存储原始ID到新节点ID的映射

// 登录函数
async function login() {
  try {
    console.log('正在登录admin账户...');
    const response = await api.post(`/user/login?userName=${ADMIN_USERNAME}&userPassword=${ADMIN_PASSWORD}`);
    
    if (response.data && response.data.data && response.data.data.userId) {
      userId = response.data.data.userId;
      console.log(`登录成功！用户ID: ${userId}`);
      return true;
    } else {
      console.error('登录失败：', response.data);
      return false;
    }
  } catch (error) {
    console.error('登录出错：', error.message);
    return false;
  }
}

// 创建图谱
async function createGraph() {
  try {
    console.log('正在创建图谱...');
    const response = await api.post('/api/graph/create', {
      user_id: userId,
      name: 'Python知识图谱',
      description: 'Python编程语言的知识结构图谱，包含基础概念、数据类型、控制流、函数、面向对象编程等核心知识点及其关系'
    });
    
    if (response.data && response.data.data && response.data.data.graph_id) {
      graphId = response.data.data.graph_id;
      console.log(`图谱创建成功！图谱ID: ${graphId}`);
      return true;
    } else {
      console.error('图谱创建失败：', response.data);
      return false;
    }
  } catch (error) {
    console.error('创建图谱出错：', error.message);
    return false;
  }
}

// 创建节点
async function createNodes() {
  try {
    console.log('正在创建节点...');
    const nodeEntries = Object.entries(graphData.nodes);
    
    for (let i = 0; i < nodeEntries.length; i++) {
      const [originalId, nodeData] = nodeEntries[i];
      
      try {
        const response = await api.post('/api/graph/node/create', {
          graph_id: graphId,
          name: nodeData.name,
          description: nodeData.description
        });
        
        if (response.data && response.data.data && response.data.data.node_id) {
          const newNodeId = response.data.data.node_id;
          nodeIdMap.set(parseInt(originalId), newNodeId);
          console.log(`节点创建成功: ${nodeData.name} (原始ID: ${originalId} -> 新ID: ${newNodeId})`);
        } else {
          console.error(`节点创建失败: ${nodeData.name}`, response.data);
        }
      } catch (error) {
        console.error(`创建节点出错: ${nodeData.name}`, error.message);
      }
      
      // 添加延迟避免请求过快
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    console.log(`节点创建完成！共创建 ${nodeIdMap.size} 个节点`);
    return true;
  } catch (error) {
    console.error('创建节点过程出错：', error.message);
    return false;
  }
}

// 创建关系
async function createRelationships() {
  try {
    console.log('正在创建关系...');
    let successCount = 0;
    
    for (const relation of graphData.relations) {
      try {
        const parentId = nodeIdMap.get(relation.parent);
        const childId = nodeIdMap.get(relation.child);
        
        if (!parentId || !childId) {
          console.warn(`跳过关系: 找不到节点ID (parent: ${relation.parent} -> ${parentId}, child: ${relation.child} -> ${childId})`);
          continue;
        }
        
        const response = await api.post('/api/graph/relationship/create', {
          graph_id: graphId,
          parent_id: parentId,
          child_id: childId
        });
        
        if (response.data && response.data.code === 200) {
          successCount++;
          console.log(`关系创建成功: ${relation.parent} -> ${relation.child}`);
        } else {
          console.error(`关系创建失败: ${relation.parent} -> ${relation.child}`, response.data);
        }
      } catch (error) {
        console.error(`创建关系出错: ${relation.parent} -> ${relation.child}`, error.message);
      }
      
      // 添加延迟避免请求过快
      await new Promise(resolve => setTimeout(resolve, 50));
    }
    
    console.log(`关系创建完成！共创建 ${successCount} 个关系`);
    return true;
  } catch (error) {
    console.error('创建关系过程出错：', error.message);
    return false;
  }
}

// 主函数
async function main() {
  console.log('开始创建Python知识图谱...');
  console.log('=====================================');
  
  // 1. 登录
  const loginSuccess = await login();
  if (!loginSuccess) {
    console.error('登录失败，程序退出');
    return;
  }
  
  // 2. 创建图谱
  const graphSuccess = await createGraph();
  if (!graphSuccess) {
    console.error('创建图谱失败，程序退出');
    return;
  }
  
  // 3. 创建节点
  const nodesSuccess = await createNodes();
  if (!nodesSuccess) {
    console.error('创建节点失败，程序退出');
    return;
  }
  
  // 4. 创建关系
  const relationsSuccess = await createRelationships();
  if (!relationsSuccess) {
    console.error('创建关系失败，程序退出');
    return;
  }
  
  console.log('=====================================');
  console.log('Python知识图谱创建完成！');
  console.log(`图谱ID: ${graphId}`);
  console.log(`节点数量: ${nodeIdMap.size}`);
  console.log(`关系数量: ${graphData.relations.length}`);
  console.log('你可以在管理界面查看和编辑这个图谱。');
}

// 运行主函数
main().catch(console.error);
