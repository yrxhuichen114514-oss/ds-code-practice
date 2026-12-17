/* 数据结构 · 代码默写室 —— 题库
 * 更新题库时，先改这里的 meta.version / updated，再提交到 GitHub Pages。
 * 每道题只需给出题面、挖空代码和答案；学习页内容在 data/study.js。
 */
window.DS_BANK = {
  meta: {
    title: "数据结构 · 代码默写室",
    version: "1.0.0",
    updated: "2026-12-17",
    repo: "https://github.com/yrxhuichen114514-oss/ds-code-practice",
    description: "基于统创 1 班数据结构九次作业整理的关键代码学习与补全练习。"
  },
  chapters: [
    {
      id: "seqlist",
      num: 1,
      title: "顺序表",
      subtitle: "插入 · 删除",
      source: "第一次作业",
      blurb: "结构体、判满、后移与长度维护。"
    },
    {
      id: "linkedlist",
      num: 2,
      title: "单链表",
      subtitle: "查找 · 插入 · 删除",
      source: "第二次作业",
      blurb: "带头结点的按位查找、插入、删除与遍历。"
    },
    {
      id: "poly",
      num: 3,
      title: "多项式相加",
      subtitle: "有序链表 · 合并",
      source: "第三次作业",
      blurb: "头插法建表，再按指数合并两个多项式链表。"
    },
    {
      id: "sqstack",
      num: 4,
      title: "顺序栈",
      subtitle: "入栈 · 出栈 · 取栈顶",
      source: "第四次作业",
      blurb: "top 指向下一个空位，出栈要先移动再取值。"
    },
    {
      id: "lkstack",
      num: 5,
      title: "链栈与进制转换",
      subtitle: "链式栈 · 栈的应用",
      source: "第五次作业",
      blurb: "头插头删，以及用栈倒序输出进制位。"
    },
    {
      id: "sqqueue",
      num: 6,
      title: "循环队列",
      subtitle: "判满 · 判空 · 入队 · 出队",
      source: "第六次作业",
      blurb: "牺牲一个存储单元判满，用取模实现循环。"
    },
    {
      id: "lkqueue",
      num: 7,
      title: "链队列",
      subtitle: "头结点 · 入队 · 出队",
      source: "第七次作业",
      blurb: "队尾入队，队头出队；删空时别忘了维护 rear。"
    },
    {
      id: "arraytree",
      num: 8,
      title: "数组完全二叉树",
      subtitle: "下标关系 · 三种遍历",
      source: "第八次作业",
      blurb: "从下标 1 开始：左孩子 2i，右孩子 2i+1。"
    },
    {
      id: "linkedtree",
      num: 9,
      title: "链式二叉树",
      subtitle: "建树 · 递归/非递归遍历",
      source: "补充作业（链式二叉树）",
      blurb: "先序建树、三种递归遍历与三种非递归遍历。"
    }
  ],
  questions: [
    {
      id: "sq-init",
      chapter: "seqlist",
      title: "顺序表初始化",
      prompt: "补全顺序表的初始化：申请数组、清空长度、记录容量。",
      difficulty: 1,
      tags: ["顺序表", "初始化"],
      hint: "数组容量用宏 LIST_INIT_SIZE，空表长度为 0。",
      explanation: "elem 指向动态数组，length 是当前有效元素个数，listsize 是数组容量。",
      code: `void initSqList(sqList& list) {
    list.elem = [[1]];
    list.length = [[2]];
    list.listsize = [[3]];
}`,
      blanks: [
        { id: "1", answer: "new elemType[LIST_INIT_SIZE]", hint: "用 new 申请 elemType 数组" },
        { id: "2", answer: "0", hint: "空表长度" },
        { id: "3", answer: "LIST_INIT_SIZE", hint: "容量宏" }
      ]
    },
    {
      id: "sq-insert",
      chapter: "seqlist",
      title: "顺序表插入",
      prompt: "补全 insertSqList：判满、把元素后移、写入、长度加一。",
      difficulty: 2,
      tags: ["顺序表", "插入", "后移"],
      hint: "后移要从最后一个元素开始；下标都要减 1。",
      explanation: "第 pos 个位置对应的下标是 pos-1。从表尾向前搬，才不会覆盖还没搬的元素。",
      code: `void insertSqList(sqList& list, int pos, elemType val) {
    if ([[1]]) {
        cout << "表格已经满了，无法插入！" << endl;
        return;
    }
    for (int i = list.length - 1; i >= pos - 1; i--) {
        [[2]]
    }
    [[3]]
    [[4]]
}`,
      blanks: [
        { id: "1", answer: "list.length == list.listsize", hint: "有效长度 == 容量" },
        { id: "2", answer: "list.elem[i + 1] = list.elem[i];", hint: "把下标 i 的元素搬到 i+1" },
        { id: "3", answer: "list.elem[pos - 1] = val;", hint: "val 放到第 pos 个位置" },
        { id: "4", answer: "list.length++;", hint: "表长加一" }
      ]
    },
    {
      id: "sq-delete",
      chapter: "seqlist",
      title: "顺序表删除",
      prompt: "补全 delSqList：先保存被删元素，再前移后续元素、缩短表长。",
      difficulty: 2,
      tags: ["顺序表", "删除", "前移"],
      hint: "被删元素要先存进引用参数 val；前移从 pos 下标开始。",
      explanation: "删除第 pos 个元素后，下标 pos 到 length-1 的元素都要向前移动一格。",
      code: `void delSqList(sqList& list, int pos, elemType& val) {
    val = [[1]];
    for (int i = pos; i <= list.length - 1; i++) {
        [[2]]
    }
    [[3]]
}`,
      blanks: [
        { id: "1", answer: "list.elem[pos - 1]", hint: "第 pos 个元素的下标" },
        { id: "2", answer: "list.elem[i - 1] = list.elem[i];", hint: "后一个元素往前覆盖" },
        { id: "3", answer: "list.length--;", hint: "表长减一" }
      ]
    },
    {
      id: "sq-loop-bounds",
      chapter: "seqlist",
      title: "后移与前移的循环边界",
      prompt: "补全两个循环的起止条件，避免下标越界或漏搬元素。",
      difficulty: 2,
      tags: ["顺序表", "边界"],
      hint: "插入时最后一个元素的下标是 length-1；删除时从 pos 下标开始搬。",
      explanation: "插入的后移从 length-1 到 pos-1；删除的前移从 pos 到 length-1。",
      code: `for (int i = list.length - 1; i >= [[1]]; i--) {
    list.elem[i + 1] = list.elem[i];
}

for (int i = pos; i <= [[2]]; i++) {
    list.elem[i - 1] = list.elem[i];
}`,
      blanks: [
        { id: "1", answer: "pos - 1", hint: "要搬到的位置恰好是 pos-1" },
        { id: "2", answer: "list.length - 1", hint: "最后一个有效元素的下标" }
      ]
    },

    {
      id: "ll-getelem",
      chapter: "linkedlist",
      title: "单链表按位查找",
      prompt: "补全 GetElem_L：从第 0 个结点（头结点）开始走 pos 步。",
      difficulty: 2,
      tags: ["单链表", "查找"],
      hint: "循环同时要看 p 是否为空和 ind 是否还没到 pos。",
      explanation: "p 从头结点出发；成功时指向第 pos 个结点，失败时 p 为 NULL。",
      code: `void GetElem_L(nodeptr list, int pos, nodeptr& e) {
    nodeptr p = list; int ind = 0;
    while ([[1]]) {
        p = p->next;
        [[2]];
    }
    e = p;
}`,
      blanks: [
        { id: "1", answer: "p && ind < pos", hint: "p 非空 且 还没走够 pos 步" },
        { id: "2", answer: "++ind", hint: "步数加一", accept: ["ind++"] }
      ]
    },
    {
      id: "ll-insert",
      chapter: "linkedlist",
      title: "单链表插入",
      prompt: "补全 insertLkList：找到前驱 p，再把新结点接在它后面。",
      difficulty: 2,
      tags: ["单链表", "插入"],
      hint: "要插在第 pos 个位置，前驱是第 pos-1 个结点。",
      explanation: "新结点先连后继，再让前驱连新结点，顺序反了会丢失后继。",
      code: `nodeptr p;
if (pos < 1) return;
GetElem_L(list, [[1]], p);
if (p == NULL) return;
nodeptr newN = new node;
newN->data = val;
newN->next = [[2]];
[[3]] = newN;`,
      blanks: [
        { id: "1", answer: "pos - 1", hint: "前驱结点的位置" },
        { id: "2", answer: "p->next", hint: "新结点先指向原来的后继" },
        { id: "3", answer: "p->next", hint: "前驱的 next 指向新结点" }
      ]
    },
    {
      id: "ll-delete",
      chapter: "linkedlist",
      title: "单链表删除",
      prompt: "补全 delLkList：保存被删结点 temp，再让前驱跳过它。",
      difficulty: 2,
      tags: ["单链表", "删除"],
      hint: "需要判断待删结点是否存在；p->next 才是第 pos 个结点。",
      explanation: "temp 指向第 pos 个结点；val 保存其数据，再修改指针并 delete。",
      code: `GetElem_L(list, pos - 1, p);
if (p == NULL || [[1]]) return;
nodeptr temp = [[2]];
val = [[3]];
p->next = [[4]];
delete temp;`,
      blanks: [
        { id: "1", answer: "p->next == NULL", hint: "前驱后面没有待删结点" },
        { id: "2", answer: "p->next", hint: "真正要删除的结点" },
        { id: "3", answer: "temp->data", hint: "把被删数据带出去" },
        { id: "4", answer: "temp->next", hint: "跳过 temp", accept: ["p->next->next"] }
      ]
    },
    {
      id: "ll-init-traverse",
      chapter: "linkedlist",
      title: "单链表初始化与遍历",
      prompt: "补全带头结点单链表的初始化，以及遍历前跳过表头。",
      difficulty: 1,
      tags: ["单链表", "头结点", "遍历"],
      hint: "头结点的 next 才是第一个数据结点。",
      explanation: "头结点不存有效数据；输出时先执行 list = list->next。",
      code: `void initLkList(nodeptr& list) {
    list = new node;
    [[1]];
}

void dispLkList(nodeptr list) {
    list = [[2]];
    while (list) {
        cout << list->data << endl;
        list = list->next;
    }
}`,
      blanks: [
        { id: "1", answer: "list->next = NULL", hint: "头结点之后暂时没有结点" },
        { id: "2", answer: "list->next", hint: "跳过头结点" }
      ]
    },

    {
      id: "poly-head-insert",
      chapter: "poly",
      title: "多项式：头插法建表",
      prompt: "补全 initPoly 中的头插法，让新结点插在头结点之后。",
      difficulty: 2,
      tags: ["多项式", "头插法"],
      hint: "新结点先连原来的第一个结点，再让头结点连新结点。",
      explanation: "这种插入方式会把用户输入的顺序倒过来；按指数递增输入，链表就是递减的。",
      code: `poly nPoly = new polynode;
cin >> nPoly->coef;
cin >> nPoly->exp;
nPoly->next = [[1]];
[[2]] = nPoly;`,
      blanks: [
        { id: "1", answer: "P->next", hint: "原来的第一个结点" },
        { id: "2", answer: "P->next", hint: "头结点的 next" }
      ]
    },
    {
      id: "poly-merge-same",
      chapter: "poly",
      title: "多项式：合并同指数项",
      prompt: "补全指数相同时的合并分支：系数不为 0 就相加，然后两个指针都后移。",
      difficulty: 3,
      tags: ["多项式", "合并", "前驱"],
      hint: "合并后的系数是 P1->coef + P2->coef；preP1 要跟着 P1 走。",
      explanation: "P1 当前项保留并吸收 P2 的系数；preP1 始终指向 P1 的前驱，供后面删除结点。",
      code: `if (P1->exp == P2->exp) {
    if ([[1]]) {
        P1->coef = [[2]];
        P1 = P1->next;
        P2 = P2->next;
        [[3]];
    } else {
        preP1->next = P1->next;
        delete P1;
        P1 = preP1->next;
        P2 = P2->next;
    }
}`,
      blanks: [
        { id: "1", answer: "P1->coef + P2->coef != 0", hint: "合并后系数不为 0" },
        { id: "2", answer: "P1->coef + P2->coef", hint: "把两个系数相加" },
        { id: "3", answer: "preP1 = preP1->next", hint: "前驱跟着 P1 后移" }
      ]
    },
    {
      id: "poly-delete-zero",
      chapter: "poly",
      title: "多项式：删除系数为 0 的项",
      prompt: "补全系数抵消为 0 时的删除代码，并让 P1 重新指向后继。",
      difficulty: 3,
      tags: ["多项式", "删除"],
      hint: "preP1 要跳过 P1；删掉之后 P1 从 preP1->next 重新取得。",
      explanation: "先改前驱的 next，再 delete，最后让 P1 指向原结点的后继。",
      code: `preP1->next = [[1]];
delete P1;
P1 = [[2]];
P2 = P2->next;`,
      blanks: [
        { id: "1", answer: "P1->next", hint: "前驱跳过 P1" },
        { id: "2", answer: "preP1->next", hint: "P1 指向删除后的下一个结点" }
      ]
    },
    {
      id: "poly-insert-p2",
      chapter: "poly",
      title: "多项式：把 P2 结点插入 P1",
      prompt: "补全指数不相等时的处理：P1 指数大就前进；P1 指数小就把 P2 插到 P1 前面。",
      difficulty: 3,
      tags: ["多项式", "插入", "指针"],
      hint: "插入前先保存 P2->next，防止链表断掉；插入后 P2 前进、preP1 也前进。",
      explanation: "P1 指数大说明 P2 的项应在后面，继续走 P1；P1 指数小则要插在 P1 前。",
      code: `if (P1->exp > P2->exp) {
    P1 = P1->next;
    [[1]];
} else {
    poly temp = [[2]];
    preP1->next = P2;
    P2->next = P1;
    [[3]];
    [[4]];
}`,
      blanks: [
        { id: "1", answer: "preP1 = preP1->next", hint: "前驱跟着 P1 走" },
        { id: "2", answer: "P2->next", hint: "先保存 P2 的下一个结点" },
        { id: "3", answer: "P2 = temp", hint: "P2 回到原来的下一个结点" },
        { id: "4", answer: "preP1 = preP1->next", hint: "preP1 移到刚插入的位置" }
      ]
    },
    {
      id: "poly-tail",
      chapter: "poly",
      title: "多项式：处理剩余链表",
      prompt: "循环结束后，如果 P1 已经走完，要把 P2 剩下的部分接上。",
      difficulty: 2,
      tags: ["多项式", "收尾"],
      hint: "只有 P1 为空时，才需要把 P2 剩余部分挂在 preP1 后面。",
      explanation: "如果 P2 先空，P1 本来就已经在结果链表里，什么都不用做。",
      code: `if ([[1]]) {
    preP1->next = P2;
}`,
      blanks: [
        { id: "1", answer: "P1 == NULL", hint: "P1 已遍历完" }
      ]
    },

    {
      id: "sqs-init",
      chapter: "sqstack",
      title: "顺序栈初始化",
      prompt: "补全顺序栈的初始化：栈底指向数组，栈顶也指向数组起点。",
      difficulty: 1,
      tags: ["顺序栈", "初始化"],
      hint: "空栈时 top 和 base 相等。",
      explanation: "top 指向下一个可以写入的位置，不是当前栈顶元素。",
      code: `s.base = new sElemType[STACK_SIZE];
s.top = [[1]];
s.size = [[2]];`,
      blanks: [
        { id: "1", answer: "s.base", hint: "空栈时栈顶等于栈底" },
        { id: "2", answer: "STACK_SIZE", hint: "容量宏" }
      ]
    },
    {
      id: "sqs-push",
      chapter: "sqstack",
      title: "顺序栈入栈",
      prompt: "补全顺序栈入栈：判满、写入、移动栈顶。",
      difficulty: 2,
      tags: ["顺序栈", "入栈"],
      hint: "元素个数等于 top - base；写完后栈顶后移一位。",
      explanation: "先判满：top - base >= size；再写入 *s.top，最后 s.top++。",
      code: `if ([[1]]) {
    cout << "栈满无法插入！" << endl;
    return;
}
*s.top = val;
[[2]];`,
      blanks: [
        { id: "1", answer: "s.top - s.base >= s.size", hint: "两个指针相减 = 当前元素个数" },
        { id: "2", answer: "s.top++", hint: "栈顶指针后移", accept: ["++s.top"] }
      ]
    },
    {
      id: "sqs-pop",
      chapter: "sqstack",
      title: "顺序栈出栈",
      prompt: "补全 pop：先把栈顶指针前移，再取出值。",
      difficulty: 2,
      tags: ["顺序栈", "出栈"],
      hint: "top 指向下一个空位，当前栈顶元素在 top 的前一个位置。",
      explanation: "出栈两步：s.top--; val = *s.top;。本作业的 pop 没有写判空，调用前必须保证栈非空。",
      code: `void pop(sqstack &s, sElemType &val) {
    [[1]]
    [[2]]
}`,
      blanks: [
        { id: "1", answer: "s.top--;", hint: "栈顶指针前移一位" },
        { id: "2", answer: "val = *s.top;", hint: "取出新的栈顶元素" }
      ]
    },
    {
      id: "sqs-top-empty",
      chapter: "sqstack",
      title: "顺序栈取栈顶与判空",
      prompt: "补全 getTop 取值表达式和主函数中的栈非空条件。",
      difficulty: 2,
      tags: ["顺序栈", "取栈顶", "判空"],
      hint: "栈顶元素在 top-1；栈非空是 top != base。",
      explanation: "getTop 只读栈顶，不移动 top；数组栈判空看 top 是否等于 base。",
      code: `val = [[1]];

while ([[2]]) {
    pop(s, val);
    cout << "当前被出栈的元素是： " << val << endl;
}`,
      blanks: [
        { id: "1", answer: "*(s.top - 1)", hint: "top 指向下一个空位，栈顶在 top-1" },
        { id: "2", answer: "s.top != s.base", hint: "栈非空" }
      ]
    },

    {
      id: "lks-push",
      chapter: "lkstack",
      title: "链栈入栈",
      prompt: "补全链栈 Push_L：新结点指向原栈顶，再更新栈顶指针。",
      difficulty: 1,
      tags: ["链栈", "入栈"],
      hint: "链栈的栈顶就是链表第一个结点，入栈用头插法。",
      explanation: "newnode->next = top; top = newnode; 顺序不能反。",
      code: `newnode->data = val;
newnode->next = [[1]];
[[2]] = newnode;`,
      blanks: [
        { id: "1", answer: "top", hint: "原来的栈顶" },
        { id: "2", answer: "top", hint: "新结点成为栈顶" }
      ]
    },
    {
      id: "lks-pop",
      chapter: "lkstack",
      title: "链栈出栈",
      prompt: "补全链栈 Pop_L：保存栈顶数据，栈顶下移，再释放原结点。",
      difficulty: 2,
      tags: ["链栈", "出栈"],
      hint: "先保存原栈顶结点 p，才能安全地 delete。",
      explanation: "top->next 才是新栈顶；val 保存原栈顶数据。",
      code: `val = [[1]];
LinkStack p = top;
top = [[2]];
delete p;`,
      blanks: [
        { id: "1", answer: "top->data", hint: "栈顶结点的数据" },
        { id: "2", answer: "top->next", hint: "新栈顶" }
      ]
    },
    {
      id: "lks-convert-loop",
      chapter: "lkstack",
      title: "进制转换：取余入栈",
      prompt: "补全进制转换的 do-while：每次取最低位入栈，再去掉最低位。",
      difficulty: 2,
      tags: ["栈应用", "进制转换"],
      hint: "最低位是 num % radix，去掉最低位是 num / radix。",
      explanation: "不断地取余和整除，余数依次入栈；最后倒序出栈就是转换结果。",
      code: `do {
    Push(S, [[1]]);
    num = [[2]];
} while (num != 0);`,
      blanks: [
        { id: "1", answer: "num % radix", hint: "取最低位" },
        { id: "2", answer: "num / radix", hint: "去掉最低位" }
      ]
    },
    {
      id: "lks-convert-output",
      chapter: "lkstack",
      title: "进制转换：出栈输出",
      prompt: "补全输出循环：当顺序栈非空时弹出并打印。",
      difficulty: 1,
      tags: ["栈应用", "进制转换"],
      hint: "顺序栈空的条件是 top == base。",
      explanation: "栈中保存的余数是从低位到高位，出栈后正好从高位到低位。",
      code: `while ([[1]]) {
    Pop(S, val);
    cout << val;
}`,
      blanks: [
        { id: "1", answer: "S.top != S.base", hint: "顺序栈非空" }
      ]
    },

    {
      id: "cqq-init",
      chapter: "sqqueue",
      title: "循环队列初始化",
      prompt: "补全循环队列初始化：申请数组，队头队尾归零，记录容量。",
      difficulty: 1,
      tags: ["循环队列", "初始化"],
      hint: "空队列 front == rear，容量使用 QUEUE_INIT_SIZE。",
      explanation: "front 指向队头元素，rear 指向下一个可插入位置。",
      code: `Q.elem = new elemType[QUEUE_INIT_SIZE];
Q.front = Q.rear = [[1]];
Q.size = [[2]];`,
      blanks: [
        { id: "1", answer: "0", hint: "初始化队头和队尾" },
        { id: "2", answer: "QUEUE_INIT_SIZE", hint: "容量宏" }
      ]
    },
    {
      id: "cqq-full",
      chapter: "sqqueue",
      title: "循环队列判满",
      prompt: "补全判满条件：牺牲一个存储单元，rear 的下一个位置等于 front 就是满。",
      difficulty: 2,
      tags: ["循环队列", "判满"],
      hint: "rear 先加一，再对容量取模。",
      explanation: "队列最多存 size-1 个元素；条件为 (rear + 1) % size == front。",
      code: `int isFull(sqQueue Q) {
    return ([[1]] + 1) % [[2]] == Q.front;
}`,
      blanks: [
        { id: "1", answer: "Q.rear", hint: "队尾指针" },
        { id: "2", answer: "Q.size", hint: "队列容量" }
      ]
    },
    {
      id: "cqq-empty",
      chapter: "sqqueue",
      title: "循环队列判空",
      prompt: "补全判空条件。",
      difficulty: 1,
      tags: ["循环队列", "判空"],
      hint: "队头指针和队尾指针相遇。",
      explanation: "front == rear 表示队空；队列最多能存 size-1 个元素。",
      code: `int isEmpty(sqQueue Q) {
    return [[1]] == [[2]];
}`,
      blanks: [
        { id: "1", answer: "Q.front", hint: "队头指针" },
        { id: "2", answer: "Q.rear", hint: "队尾指针" }
      ]
    },
    {
      id: "cqq-enqueue",
      chapter: "sqqueue",
      title: "循环队列入队",
      prompt: "补全入队：判满、写入队尾、队尾循环后移。",
      difficulty: 2,
      tags: ["循环队列", "入队"],
      hint: "写入位置是 Q.elem[Q.rear]；后移要取模。",
      explanation: "先判满，再写值，最后 rear = (rear + 1) % size。",
      code: `if ([[1]] == 1) {
    cout << "目前队满无法入队！" << endl;
    return;
}
[[2]];
[[3]];`,
      blanks: [
        { id: "1", answer: "isFull(Q)", hint: "调用判满函数" },
        { id: "2", answer: "Q.elem[Q.rear] = val", hint: "写入当前队尾位置" },
        { id: "3", answer: "Q.rear = (Q.rear + 1) % Q.size", hint: "队尾循环后移" }
      ]
    },
    {
      id: "cqq-dequeue",
      chapter: "sqqueue",
      title: "循环队列出队",
      prompt: "补全出队：判空、保存队头元素、队头循环后移。",
      difficulty: 2,
      tags: ["循环队列", "出队"],
      hint: "队头元素在 Q.elem[Q.front]；front 后移也要取模。",
      explanation: "判空后先取值，再移动 front；出队不移动 rear。",
      code: `if ([[1]] == 1) {
    cout << "目前队空无法出队！" << endl;
    return;
}
[[2]];
[[3]];`,
      blanks: [
        { id: "1", answer: "isEmpty(Q)", hint: "调用判空函数" },
        { id: "2", answer: "val = Q.elem[Q.front]", hint: "保存队头元素" },
        { id: "3", answer: "Q.front = (Q.front + 1) % Q.size", hint: "队头循环后移" }
      ]
    },

    {
      id: "lkq-init",
      chapter: "lkqueue",
      title: "链队列初始化",
      prompt: "补全链队列初始化：创建头结点，front 和 rear 都指向它。",
      difficulty: 1,
      tags: ["链队列", "初始化", "头结点"],
      hint: "空队列中 front 和 rear 指向同一个头结点。",
      explanation: "头结点不存有效元素；head->next == NULL 表示队列为空。",
      code: `qnodeptr head = new qnode;
Q.front = Q.rear = [[1]];
[[2]] = NULL;`,
      blanks: [
        { id: "1", answer: "head", hint: "新创建的头结点" },
        { id: "2", answer: "head->next", hint: "头结点的 next" }
      ]
    },
    {
      id: "lkq-enqueue",
      chapter: "lkqueue",
      title: "链队列入队",
      prompt: "补全入队：把新结点接在队尾，然后把 rear 指向新结点。",
      difficulty: 2,
      tags: ["链队列", "入队"],
      hint: "Q.rear 指向最后一个有效结点。",
      explanation: "Q.rear->next = newnode; Q.rear = newnode; 两行顺序不能反。",
      code: `newnode->data = val;
newnode->next = NULL;
[[1]];
[[2]];`,
      blanks: [
        { id: "1", answer: "Q.rear->next = newnode", hint: "原队尾连新结点" },
        { id: "2", answer: "Q.rear = newnode", hint: "更新队尾" }
      ]
    },
    {
      id: "lkq-dequeue",
      chapter: "lkqueue",
      title: "链队列出队",
      prompt: "补全出队：删除头结点后的第一个结点；如果删空了，rear 要回到 front。",
      difficulty: 3,
      tags: ["链队列", "出队", "边界"],
      hint: "temp 是真正的队头结点；删完后 front->next == NULL 说明队列空了。",
      explanation: "出队后若队列为空，必须把 rear 复位为 front，否则后续入队会接错位置。",
      code: `qnodeptr temp = [[1]];
val = temp->data;
Q.front->next = [[2]];
delete temp;
if ([[3]]) {
    Q.rear = Q.front;
}`,
      blanks: [
        { id: "1", answer: "Q.front->next", hint: "头结点后的第一个结点" },
        { id: "2", answer: "temp->next", hint: "头结点跳过 temp" },
        { id: "3", answer: "Q.front->next == NULL", hint: "删除后队列为空" }
      ]
    },
    {
      id: "lkq-empty",
      chapter: "lkqueue",
      title: "链队列判空",
      prompt: "补全判空函数。",
      difficulty: 1,
      tags: ["链队列", "判空"],
      hint: "看头结点后面有没有元素。",
      explanation: "带头结点链队列为空时，front->next 为 NULL。",
      code: `int isEmpty(lkQueue Q) {
    return [[1]];
}`,
      blanks: [
        { id: "1", answer: "Q.front->next == NULL", hint: "头结点后面没有元素" }
      ]
    },

    {
      id: "arrtree-child",
      chapter: "arraytree",
      title: "完全二叉树的左右孩子下标",
      prompt: "补全先序遍历中左右孩子的下标。",
      difficulty: 1,
      tags: ["完全二叉树", "下标"],
      hint: "根从 1 开始编号时，左孩子是 2i，右孩子是 2i+1。",
      explanation: "数组完全二叉树常把根放在下标 1，这样父子下标关系最简单。",
      code: `preorder([[1]], tree);
preorder([[2]], tree);`,
      blanks: [
        { id: "1", answer: "2 * root", hint: "左孩子" },
        { id: "2", answer: "2 * root + 1", hint: "右孩子" }
      ]
    },
    {
      id: "arrtree-pre",
      chapter: "arraytree",
      title: "数组二叉树先序遍历",
      prompt: "补全先序遍历：判当前结点存在、访问、递归左右子树。",
      difficulty: 2,
      tags: ["完全二叉树", "先序遍历"],
      hint: "isEmpty(tree[root]) 返回 tree[root]，非 0 表示结点存在。",
      explanation: "先访问根 tree[root]，再访问下标 2*root 和 2*root+1。",
      code: `void preorder(int root, int tree[]) {
    if ([[1]]) {
        cout << tree[root] << endl;
        preorder(2 * root, tree);
        [[2]];
    }
}`,
      blanks: [
        { id: "1", answer: "isEmpty(tree[root]) != 0", hint: "当前位置有结点", accept: ["tree[root] != 0"] },
        { id: "2", answer: "preorder(2 * root + 1, tree)", hint: "递归访问右子树" }
      ]
    },
    {
      id: "arrtree-in-post",
      chapter: "arraytree",
      title: "数组二叉树中序与后序遍历",
      prompt: "补全中序、后序遍历中左右子树的递归调用。",
      difficulty: 2,
      tags: ["完全二叉树", "中序遍历", "后序遍历"],
      hint: "中序：左 — 根 — 右；后序：左 — 右 — 根。",
      explanation: "函数内部都用 2*root 访问左孩子、2*root+1 访问右孩子。",
      code: `void inorder(int root, int tree[]) {
    if (isEmpty(tree[root]) != 0) {
        [[1]];
        cout << tree[root] << endl;
        [[2]];
    }
}

void postorder(int root, int tree[]) {
    if (isEmpty(tree[root]) != 0) {
        [[3]];
        [[4]];
        cout << tree[root] << endl;
    }
}`,
      blanks: [
        { id: "1", answer: "inorder(2 * root, tree)", hint: "中序左子树" },
        { id: "2", answer: "inorder(2 * root + 1, tree)", hint: "中序右子树" },
        { id: "3", answer: "postorder(2 * root, tree)", hint: "后序左子树" },
        { id: "4", answer: "postorder(2 * root + 1, tree)", hint: "后序右子树" }
      ]
    },
    {
      id: "arrtree-main",
      chapter: "arraytree",
      title: "数组建树与遍历入口",
      prompt: "补全数组大小、循环起点与根结点下标。",
      difficulty: 1,
      tags: ["完全二叉树", "主函数"],
      hint: "根结点放在下标 1，0 号位置不用。",
      explanation: "tree[100] 初始化为 0；tree[1] 到 tree[12] 依次放 1 到 12；从 preorder(1, tree) 开始遍历。",
      code: `int tree[[1]] = {0};
for (int i = [[2]]; i <= 12; i++) {
    tree[i] = i;
}
preorder([[3]], tree);`,
      blanks: [
        { id: "1", answer: "100", hint: "数组大小" },
        { id: "2", answer: "1", hint: "从下标 1 开始编号" },
        { id: "3", answer: "1", hint: "根结点的下标" }
      ]
    },

    {
      id: "tree-create-rec",
      chapter: "linkedtree",
      title: "递归先序建树",
      prompt: "补全递归建树：非 # 就创建根结点，再递归建左右子树；# 表示空树。",
      difficulty: 2,
      tags: ["二叉树", "建树", "递归"],
      hint: "按“根—左—右”的顺序读取输入，# 是空标记。",
      explanation: "递归建树按先序顺序读字符；每个 # 对应一个空指针，所以输入序列必须完整。",
      code: `if (data != '#') {
    T = [[1]];
    T->data = data;
    [[2]];
    [[3]];
} else {
    T = [[4]];
}`,
      blanks: [
        { id: "1", answer: "new treenode", hint: "创建新结点" },
        { id: "2", answer: "preOrderCreateTree(T->leftchild)", hint: "递归建左子树" },
        { id: "3", answer: "preOrderCreateTree(T->rightchild)", hint: "递归建右子树" },
        { id: "4", answer: "NULL", hint: "空树" }
      ]
    },
    {
      id: "tree-rec-pre",
      chapter: "linkedtree",
      title: "递归先序遍历",
      prompt: "补全先序遍历的左右子树递归调用。",
      difficulty: 1,
      tags: ["二叉树", "先序遍历", "递归"],
      hint: "先序遍历：根 — 左 — 右。",
      explanation: "先访问根结点，再递归左子树，最后递归右子树。",
      code: `void preOrder(tree T) {
    if (T != NULL) {
        cout << T->data << endl;
        [[1]];
        [[2]];
    }
}`,
      blanks: [
        { id: "1", answer: "preOrder(T->leftchild)", hint: "递归左子树" },
        { id: "2", answer: "preOrder(T->rightchild)", hint: "递归右子树" }
      ]
    },
    {
      id: "tree-rec-in",
      chapter: "linkedtree",
      title: "递归中序遍历",
      prompt: "补全中序遍历的左右子树递归调用。",
      difficulty: 1,
      tags: ["二叉树", "中序遍历", "递归"],
      hint: "中序遍历：左 — 根 — 右。",
      explanation: "先递归左子树，再访问根结点，最后递归右子树。",
      code: `void inOrder(tree T) {
    if (T != NULL) {
        [[1]];
        cout << T->data << endl;
        [[2]];
    }
}`,
      blanks: [
        { id: "1", answer: "inOrder(T->leftchild)", hint: "递归左子树" },
        { id: "2", answer: "inOrder(T->rightchild)", hint: "递归右子树" }
      ]
    },
    {
      id: "tree-rec-post",
      chapter: "linkedtree",
      title: "递归后序遍历",
      prompt: "补全后序遍历的左右子树递归调用。",
      difficulty: 1,
      tags: ["二叉树", "后序遍历", "递归"],
      hint: "后序遍历：左 — 右 — 根。",
      explanation: "先递归左右子树，最后才访问根结点。",
      code: `void postOrder(tree T) {
    if (T != NULL) {
        [[1]];
        [[2]];
        cout << T->data << endl;
    }
}`,
      blanks: [
        { id: "1", answer: "postOrder(T->leftchild)", hint: "递归左子树" },
        { id: "2", answer: "postOrder(T->rightchild)", hint: "递归右子树" }
      ]
    },
    {
      id: "tree-nonrec-pre",
      chapter: "linkedtree",
      title: "非递归先序遍历",
      prompt: "补全非递归先序遍历：弹出即访问，先压右孩子，再压左孩子。",
      difficulty: 3,
      tags: ["二叉树", "先序遍历", "栈"],
      hint: "栈是后进先出，所以想让左孩子先出栈，就要先压右孩子。",
      explanation: "取栈顶并弹出，输出后先 push 右、再 push 左，下一轮就会先处理左子树。",
      code: `s.push(T);
while (!s.empty()) {
    tree p = s.top();
    [[1]];
    cout << p->data << endl;
    if (p->rightchild != NULL) [[2]];
    if (p->leftchild != NULL) [[3]];
}`,
      blanks: [
        { id: "1", answer: "s.pop()", hint: "访问完就弹出" },
        { id: "2", answer: "s.push(p->rightchild)", hint: "先压右孩子" },
        { id: "3", answer: "s.push(p->leftchild)", hint: "后压左孩子" }
      ]
    },
    {
      id: "tree-nonrec-in",
      chapter: "linkedtree",
      title: "非递归中序遍历",
      prompt: "补全非递归中序遍历：一路向左压栈；弹出后访问，再转向右子树。",
      difficulty: 3,
      tags: ["二叉树", "中序遍历", "栈"],
      hint: "内层 while 走到底；弹出栈顶是访问时机；之后 p 指向右孩子。",
      explanation: "把左链上的结点依次入栈，弹出一个就访问，然后转向它的右子树。",
      code: `while (p != NULL || !s.empty()) {
    while (p != NULL) {
        [[1]];
        p = p->leftchild;
    }
    if (!s.empty()) {
        p = s.top();
        [[2]];
        cout << p->data << endl;
        p = [[3]];
    }
}`,
      blanks: [
        { id: "1", answer: "s.push(p)", hint: "当前结点入栈" },
        { id: "2", answer: "s.pop()", hint: "栈顶结点出栈" },
        { id: "3", answer: "p->rightchild", hint: "转向右子树" }
      ]
    },
    {
      id: "tree-nonrec-post",
      chapter: "linkedtree",
      title: "非递归后序遍历（双栈）",
      prompt: "补全双栈后序遍历：s1 弹出结点放入 s2，最后依次弹出 s2。",
      difficulty: 3,
      tags: ["二叉树", "后序遍历", "栈"],
      hint: "s1 按“根—右—左”访问，压入 s2 后倒出来就是“左—右—根”。",
      explanation: "遍历 s1 时先压左、再压右，保证右孩子先出；把所有结点压入 s2 再弹出。",
      code: `s1.push(T);
while (!s1.empty()) {
    tree p = s1.top();
    s1.pop();
    [[1]];
    if (p->leftchild != NULL) s1.push(p->leftchild);
    if (p->rightchild != NULL) s1.push(p->rightchild);
}
while (!s2.empty()) {
    cout << s2.top()->data << endl;
    [[2]];
}`,
      blanks: [
        { id: "1", answer: "s2.push(p)", hint: "把 s1 弹出的结点存入 s2" },
        { id: "2", answer: "s2.pop()", hint: "输出后弹出" }
      ]
    },
    {
      id: "tree-create-nonrec",
      chapter: "linkedtree",
      title: "非递归建树的状态机",
      prompt: "补全非递归建树中状态 1 和状态 2 的操作。",
      difficulty: 3,
      tags: ["二叉树", "建树", "非递归"],
      hint: "状态 0 处理左孩子，状态 1 处理右孩子，状态 2 左右都处理完就出栈。",
      explanation: "栈里保存 (结点, 状态)；状态 1 处理完右孩子后改为 2，状态 2 直接 pop。",
      code: `if (state == 0) {
    st.top().second = 1;
    // 处理左孩子 ...
} else if (state == 1) {
    st.top().second = [[1]];
    // 处理右孩子 ...
} else {
    [[2]];
}`,
      blanks: [
        { id: "1", answer: "2", hint: "左右孩子都处理完了" },
        { id: "2", answer: "st.pop()", hint: "当前结点出栈" }
      ]
    }
  ]
};
