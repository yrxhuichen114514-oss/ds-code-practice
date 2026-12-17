/* 数据结构 · 代码默写室 —— 学习页内容
 * 卡片按章节组织。每张卡片包含：一段可以完整阅读的代码 + 必记点 + 易错点。
 */
window.DS_STUDY = {
  cards: [
    {
      id: "seqlist-struct",
      chapter: "seqlist",
      title: "顺序表的结构与初始化",
      summary: "一句话：length 记有效元素个数，listsize 记数组容量，elem 指向动态数组。",
      points: [
        "顺序表用一段连续空间存元素，支持 O(1) 随机访问。",
        "判满条件是 list.length == list.listsize。",
        "插入、删除平均要移动 O(n) 个元素。"
      ],
      pitfalls: [
        "length 不是容量，容量是 listsize。",
        "初始化后元素还没有赋值，不能直接把 length 当实际数据。"
      ],
      code: `#define elemType int
#define LIST_INIT_SIZE 100

typedef struct sqList {
    elemType* elem;   // 动态数组首地址
    int length;       // 当前有效元素个数
    int listsize;     // 当前数组容量
};

void initSqList(sqList& list) {
    list.elem = new elemType[LIST_INIT_SIZE];
    list.length = 0;
    list.listsize = LIST_INIT_SIZE;
}`
    },
    {
      id: "seqlist-insert",
      chapter: "seqlist",
      title: "顺序表插入：从后往前搬",
      summary: "第 pos 个位置对应下标 pos-1。先从表尾开始后移，腾出位置，再写入并 length++。",
      points: [
        "先判满，再搬元素，最后写入并更新表长。",
        "后移必须从最后一个元素开始，否则会覆盖还没搬走的数据。",
        "循环边界：i = length-1 到 pos-1。"
      ],
      pitfalls: [
        "循环写成从 pos-1 开始往后搬，会把元素覆盖掉。",
        "插入位置 pos 是 1 开始计数，下标要减 1。",
        "本作业没有检查 pos 的合法性；完整实现应判断 1 ≤ pos ≤ length+1。"
      ],
      code: `void insertSqList(sqList& list, int pos, elemType val) {
    if (list.length == list.listsize) {
        cout << "表格已经满了，无法插入！" << endl;
        return;
    }

    // 下标 pos-1 空出来
    for (int i = list.length - 1; i >= pos - 1; i--) {
        list.elem[i + 1] = list.elem[i];
    }

    list.elem[pos - 1] = val;
    list.length++;
}`
    },
    {
      id: "seqlist-delete",
      chapter: "seqlist",
      title: "顺序表删除：记住被删元素，再前移",
      summary: "先用引用参数 val 保存被删元素，再把后面的元素逐个前移，最后 length--。",
      points: [
        "被删元素下标是 pos-1，先保存，避免覆盖后丢失。",
        "前移循环从 pos 开始，到 length-1 结束。",
        "删除后表长减一。"
      ],
      pitfalls: [
        "循环从 pos-1 开始会把被删元素也搬走，逻辑出错。",
        "本作业没有检查 pos 是否在 1..length 内；考试若要求健壮性要补上。"
      ],
      code: `void delSqList(sqList& list, int pos, elemType& val) {
    val = list.elem[pos - 1];

    for (int i = pos; i <= list.length - 1; i++) {
        list.elem[i - 1] = list.elem[i];
    }

    list.length--;
}`
    },
    {
      id: "linkedlist-get",
      chapter: "linkedlist",
      title: "带头结点的单链表：初始化、查找、遍历",
      summary: "头结点不算有效元素。按位查找从头结点走 pos 步，遍历前先跳过头结点。",
      points: [
        "GetElem_L 返回结点指针，按位置查找需要 O(n) 时间。",
        "pos=0 时返回头结点；找不到时 e 为 NULL。",
        "遍历时先 list = list->next，再逐个输出。"
      ],
      pitfalls: [
        "忘记头结点会让“第 1 个结点”和“第 0 个结点”混淆。",
        "循环条件要同时写 p 和 ind < pos，缺一个可能空指针。"
      ],
      code: `#define elemType char

typedef struct node {
    elemType data = 'A';
    struct node* next;
} *nodeptr;

void initLkList(nodeptr& list) {
    list = new node;
    list->next = NULL;
}

void GetElem_L(nodeptr list, int pos, nodeptr& e) {
    nodeptr p = list;
    int ind = 0;
    while (p && ind < pos) {
        p = p->next;
        ++ind;
    }
    e = p;
}

void dispLkList(nodeptr list) {
    list = list->next;
    while (list) {
        cout << list->data << endl;
        list = list->next;
    }
}`
    },
    {
      id: "linkedlist-insert-delete",
      chapter: "linkedlist",
      title: "单链表插入与删除：先连后继，再改前驱",
      summary: "插入时新结点先指向 p->next，再让 p->next 指向新结点；删除时保存 temp，修改指针后 delete。",
      points: [
        "插入第 pos 个位置，要找第 pos-1 个结点 p（前驱）。",
        "删除第 pos 个结点，要判断 p 和 p->next 都存在。",
        "删除时通过引用参数 val 带回被删数据。"
      ],
      pitfalls: [
        "先改 p->next 再改新结点的 next，会丢失后面的整条链。",
        "删除时忘了 delete temp 会内存泄漏。",
        "pos 越界或前驱为空时要直接返回。"
      ],
      code: `void insertLkList(nodeptr list, int pos, elemType val) {
    nodeptr p;
    if (pos < 1) return;
    GetElem_L(list, pos - 1, p);
    if (p == NULL) return;

    nodeptr newN = new node;
    newN->data = val;
    newN->next = p->next;
    p->next = newN;
}

void delLkList(nodeptr list, int pos, elemType& val) {
    nodeptr p;
    if (pos < 1) return;
    GetElem_L(list, pos - 1, p);
    if (p == NULL || p->next == NULL) return;

    nodeptr temp = p->next;
    val = temp->data;
    p->next = temp->next;
    delete temp;
}`
    },
    {
      id: "poly-build",
      chapter: "poly",
      title: "多项式链表：头插法建表与输出",
      summary: "每个结点存 coef 和 exp。头插法把新项插在最前面，所以输入顺序会被反过来。",
      points: [
        "多项式结构体包含系数 coef、指数 exp 和 next 指针。",
        "头插法：nPoly->next = P->next; P->next = nPoly;。",
        "若输入时指数递增，头插后链表正好按指数递减；polyAdd 默认链表有序。"
      ],
      pitfalls: [
        "如果直接按题目顺序输入，又没有排序，polyAdd 的“有序合并”前提就不成立。",
        "输出时先 P = P->next 跳过头结点。",
        "每次插入都要 new 一个新结点，不能反复用同一个变量。"
      ],
      code: `typedef struct polynode {
    float coef;
    int exp;
    polynode* next;
} *poly;

void initPoly(poly& P) {
    P = new polynode;
    P->next = NULL;

    int itemNum;
    cout << "请输入多项式的项数" << endl;
    cin >> itemNum;
    for (int i = 1; i <= itemNum; i++) {
        poly nPoly = new polynode;
        cout << "现在开始输入多项式的第" << i << "项：" << endl;
        cout << "请输入本项的系数： " << endl;
        cin >> nPoly->coef;
        cout << "请输入本项的指数： " << endl;
        cin >> nPoly->exp;

        nPoly->next = P->next;  // 新结点指向原来的第一项
        P->next = nPoly;        // 头结点指向新结点
    }
}

void ptPoly(poly P) {
    P = P->next;
    while (P != NULL) {
        cout << " " << P->coef << "x^" << P->exp;
        if (P->next != NULL) cout << " + ";
        P = P->next;
    }
}`
    },
    {
      id: "poly-add",
      chapter: "poly",
      title: "多项式相加：一边比较指数，一边合并",
      summary: "按指数从大到小扫描：指数相同就合并（系数抵消则删除），P1 指数大就前进，P1 指数小就把 P2 插入 P1 前面。",
      points: [
        "三个指针：P1、P2 扫描，preP1 记住 P1 的前驱。",
        "同指数：系数和不为 0 就相加；为 0 就删除 P1，两个链表指针同时后移。",
        "P1 指数大：P2 应在后面，P1 前进；P1 指数小：把 P2 插到 P1 前面。",
        "收尾：如果 P1 先空，把 P2 剩余部分接到 preP1 后面。"
      ],
      pitfalls: [
        "插入 P2 前必须先用 temp 保存 P2->next，否则会丢掉 P2 后面的链。",
        "删除 P1 后，P1 要从 preP1->next 重新取，不能继续用已释放的结点。",
        "preP1 必须始终指向 P1 的前驱，前进时要同步移动。"
      ],
      code: `void polyAdd(poly P1, poly P2) {
    poly preP1 = P1;
    P1 = P1->next;
    P2 = P2->next;

    while (P1 != NULL && P2 != NULL) {
        if (P1->exp == P2->exp) {
            if (P1->coef + P2->coef != 0) {
                P1->coef = P1->coef + P2->coef;
                P1 = P1->next;
                P2 = P2->next;
                preP1 = preP1->next;
            } else {
                preP1->next = P1->next;
                delete P1;
                P1 = preP1->next;
                P2 = P2->next;
            }
        } else {
            if (P1->exp > P2->exp) {
                P1 = P1->next;
                preP1 = preP1->next;
            } else {
                poly temp = P2->next;
                preP1->next = P2;
                P2->next = P1;
                P2 = temp;
                preP1 = preP1->next;
            }
        }
    }

    if (P1 == NULL) {
        preP1->next = P2;
    }
}`
    },
    {
      id: "sqstack-all",
      chapter: "sqstack",
      title: "顺序栈：top 指向下一个空位",
      summary: "栈顶指针 top 不指向当前元素，而是指向下一个可写入位置；所以出栈要先 --top 再取值。",
      points: [
        "空栈：top == base；满栈：top - base >= size。",
        "入栈：先写 *top，再 top++。",
        "出栈：先 top--，再取 *top；取栈顶但不弹出：*(top - 1)。"
      ],
      pitfalls: [
        "把 top 当成指向栈顶元素，会导致出栈后取错位置。",
        "本作业的 pop 没有检查栈空，调用前必须保证非空。",
        "top 和 base 是指针，不能直接和 size 比较。"
      ],
      code: `#define sElemType int
#define STACK_SIZE 10

typedef struct sqstack {
    sElemType* top;
    sElemType* base;
    int size;
} sqstack;

void initStack(sqstack& s) {
    s.base = new sElemType[STACK_SIZE];
    s.top = s.base;
    s.size = STACK_SIZE;
}

void push(sqstack& s, sElemType val) {
    if (s.top - s.base >= s.size) {
        cout << "栈满无法插入！" << endl;
        return;
    }
    *s.top = val;
    s.top++;
}

void pop(sqstack& s, sElemType& val) {
    s.top--;
    val = *s.top;
}

void getTop(sqstack s, sElemType& val) {
    val = *(s.top - 1);
}`
    },
    {
      id: "lkstack-all",
      chapter: "lkstack",
      title: "链栈：只对栈顶操作的单链表",
      summary: "链栈不需要头结点，top 直接指向栈顶结点；入栈是头插，出栈是头删。",
      points: [
        "空栈：top == NULL。",
        "入栈：新结点 next 指向原 top，再让 top 指向新结点。",
        "出栈：保存原 top 的数据，top 下移，最后 delete 原结点。"
      ],
      pitfalls: [
        "入栈时先改 top 再连 next，会找不到原来的栈顶。",
        "出栈前要判空；本作业主函数用 top != NULL 控制循环。"
      ],
      code: `typedef struct SNode {
    SElemType data;
    struct SNode* next;
} *LinkStack;

void initLkStack(LinkStack& top) {
    top = NULL;
}

void Push_L(LinkStack& top, SElemType val) {
    LinkStack newnode = new SNode;
    newnode->data = val;
    newnode->next = top;
    top = newnode;
}

void Pop_L(LinkStack& top, SElemType& val) {
    if (top == NULL) {
        cout << "栈空无法弹出！" << endl;
        return;
    }
    val = top->data;
    LinkStack p = top;
    top = top->next;
    delete p;
}`
    },
    {
      id: "lkstack-conversion",
      chapter: "lkstack",
      title: "栈的应用：十进制转任意进制",
      summary: "不断对 radix 取余，余数入栈；除到 0 后依次出栈，输出的就是倒序后的进制位。",
      points: [
        "循环用 do-while，保证 num=0 时也能处理一次。",
        "入栈：num % radix；更新：num = num / radix。",
        "栈空条件（顺序栈）：S.top == S.base。"
      ],
      pitfalls: [
        "余数是从低位到高位产生的，必须借助栈倒序输出。",
        "本作业直接输出数字，16 进制的 10~15 不会显示成 A~F。",
        "顺序栈和链栈的判空方式不同：顺序栈比 top/base，链栈比 top/NULL。"
      ],
      code: `void conversion(int num, int radix) {
    SqStack S;
    InitStack(S);

    do {
        Push(S, num % radix);
        num = num / radix;
    } while (num != 0);

    SElemType val;
    while (S.top != S.base) {
        Pop(S, val);
        cout << val;
    }
    cout << endl;
}`
    },
    {
      id: "sqqueue-all",
      chapter: "sqqueue",
      title: "循环队列：牺牲一个单元判满",
      summary: "front 指向队头元素，rear 指向下一个空位；队满条件是 (rear+1)%size == front。",
      points: [
        "队空：front == rear。",
        "队满：牺牲一个单元，最多存 size-1 个元素。",
        "入队写 elem[rear] 后 rear = (rear+1)%size；出队取 elem[front] 后 front = (front+1)%size。"
      ],
      pitfalls: [
        "不能直接用 rear == front 判满，因为空队列也是这个条件。",
        "忘记取模，指针到数组末尾就越界了。",
        "先写值再移动 rear；出队先取值再移动 front。"
      ],
      code: `#define elemType int
#define QUEUE_INIT_SIZE 15

typedef struct sqQueue {
    elemType* elem;
    int front;
    int rear;
    int size;
} sqQueue;

void initQUEUE(sqQueue& Q) {
    Q.elem = new elemType[QUEUE_INIT_SIZE];
    Q.front = Q.rear = 0;
    Q.size = QUEUE_INIT_SIZE;
}

int isFull(sqQueue Q) {
    return (Q.rear + 1) % Q.size == Q.front;
}

int isEmpty(sqQueue Q) {
    return Q.front == Q.rear;
}

void enQueue(sqQueue& Q, elemType val) {
    if (isFull(Q) == 1) {
        cout << "目前队满无法入队！" << endl;
        return;
    }
    Q.elem[Q.rear] = val;
    Q.rear = (Q.rear + 1) % Q.size;
}

void deQueue(sqQueue& Q, elemType& val) {
    if (isEmpty(Q) == 1) {
        cout << "目前队空无法出队！" << endl;
        return;
    }
    val = Q.elem[Q.front];
    Q.front = (Q.front + 1) % Q.size;
}`
    },
    {
      id: "lkqueue-all",
      chapter: "lkqueue",
      title: "链队列：头结点、队头、队尾",
      summary: "front 和 rear 都指向头结点表示空队列；入队接在 rear 后面，出队删 front 后面那个结点。",
      points: [
        "初始化：head = new qnode; front = rear = head; head->next = NULL。",
        "入队：rear->next = newnode; rear = newnode。",
        "出队：temp = front->next; front->next = temp->next; delete temp。",
        "删完后如果 front->next == NULL，要把 rear 复位为 front。"
      ],
      pitfalls: [
        "出队后忘记重置 rear，下一次入队会接到已删除的结点上。",
        "队头不是 front，而是 front->next。",
        "空队列判断：front->next == NULL。"
      ],
      code: `typedef struct qnode {
    elemType data;
    qnode* next;
} *qnodeptr;

typedef struct lkQueue {
    qnodeptr front;
    qnodeptr rear;
} lkQueue;

void initLkQueue(lkQueue& Q) {
    qnodeptr head = new qnode;
    Q.front = Q.rear = head;
    head->next = NULL;
}

void enQueue(lkQueue& Q, elemType val) {
    qnodeptr newnode = new qnode;
    newnode->data = val;
    newnode->next = NULL;
    Q.rear->next = newnode;
    Q.rear = newnode;
}

void deQueue(lkQueue& Q, elemType& val) {
    if (Q.front->next == NULL) {
        cout << "当前队列为空，无法出队！" << endl;
        return;
    }
    qnodeptr temp = Q.front->next;
    val = temp->data;
    Q.front->next = temp->next;
    delete temp;

    if (Q.front->next == NULL) {
        Q.rear = Q.front;
    }
}

int isEmpty(lkQueue Q) {
    return Q.front->next == NULL;
}`
    },
    {
      id: "arraytree-traverse",
      chapter: "arraytree",
      title: "数组完全二叉树：下标就是指针",
      summary: "根放在下标 1，结点 i 的左孩子是 2i，右孩子是 2i+1；三种遍历只是访问根的时机不同。",
      points: [
        "根从 1 开始：i 的左孩子 2i，右孩子 2i+1。",
        "先序：访问根 → 左 → 右；中序：左 → 根 → 右；后序：左 → 右 → 根。",
        "tree[root] 为 0 表示空结点；本作业用 isEmpty(tree[root]) 判断。"
      ],
      pitfalls: [
        "数组下标从 0 开始编号时，孩子公式会变成 2i+1 / 2i+2，不要混用。",
        "结点值为 0 会被当成空结点，所以数组用 0 作空标记时，真实结点值不能为 0。",
        "递归可能访问到超过数组范围的下标，完整实现要加下标上界判断。"
      ],
      code: `int isEmpty(int root) {
    return root;
}

void preorder(int root, int tree[]) {
    if (isEmpty(tree[root]) != 0) {
        cout << tree[root] << endl;
        preorder(2 * root, tree);
        preorder(2 * root + 1, tree);
    }
}

void inorder(int root, int tree[]) {
    if (isEmpty(tree[root]) != 0) {
        inorder(2 * root, tree);
        cout << tree[root] << endl;
        inorder(2 * root + 1, tree);
    }
}

void postorder(int root, int tree[]) {
    if (isEmpty(tree[root]) != 0) {
        postorder(2 * root, tree);
        postorder(2 * root + 1, tree);
        cout << tree[root] << endl;
    }
}`
    },
    {
      id: "linkedtree-create",
      chapter: "linkedtree",
      title: "链式二叉树：递归先序建树",
      summary: "按“根—左—右”的顺序读字符，# 代表空；非 # 就创建结点，然后递归建左右子树。",
      points: [
        "树结点有三个域：data、leftchild、rightchild。",
        "建树函数的参数是 tree& T（指针的引用），才能修改外部的树根。",
        "每个 # 对应一个空指针，所以输入序列必须完整。"
      ],
      pitfalls: [
        "忘记对 T 取引用，递归里创建的结点无法传回上层。",
        "创建结点后要马上递归 leftchild 和 rightchild。",
        "输入字符用 cin >> data，不要用 cin.getline 混读。"
      ],
      code: `typedef struct treenode {
    elemtype data;
    treenode* leftchild;
    treenode* rightchild;
} *tree;

void preOrderCreateTree(tree& T) {
    elemtype data;
    cin >> data;
    if (data != '#') {
        T = new treenode;
        T->data = data;
        preOrderCreateTree(T->leftchild);
        preOrderCreateTree(T->rightchild);
    } else {
        T = NULL;
    }
}`
    },
    {
      id: "linkedtree-recursive",
      chapter: "linkedtree",
      title: "递归遍历：先序、中序、后序",
      summary: "三种遍历的差别只在“什么时候访问根结点”；左右子树永远先左后右。",
      points: [
        "先序：根 → 左子树 → 右子树。",
        "中序：左子树 → 根 → 右子树。",
        "后序：左子树 → 右子树 → 根。"
      ],
      pitfalls: [
        "不要记成“先序就是先左后右”，先序是先访问根。",
        "递归出口是 T == NULL。",
        "三种遍历的递归结构相同，只是访问语句位置不同。"
      ],
      code: `void preOrder(tree T) {
    if (T != NULL) {
        cout << T->data << endl;
        preOrder(T->leftchild);
        preOrder(T->rightchild);
    }
}

void inOrder(tree T) {
    if (T != NULL) {
        inOrder(T->leftchild);
        cout << T->data << endl;
        inOrder(T->rightchild);
    }
}

void postOrder(tree T) {
    if (T != NULL) {
        postOrder(T->leftchild);
        postOrder(T->rightchild);
        cout << T->data << endl;
    }
}`
    },
    {
      id: "linkedtree-nonrecursive",
      chapter: "linkedtree",
      title: "非递归遍历：用栈保存“回头路”",
      summary: "先序弹栈即访问；中序一路向左压栈；后序用两个栈把“根右左”倒成“左右根”。",
      points: [
        "先序：弹出栈顶就输出，先压右孩子，再压左孩子。",
        "中序：当前结点一路压栈到最左，弹出后访问，再转向右子树。",
        "后序：s1 弹出结点放入 s2，s2 最后依次弹出就是后序。"
      ],
      pitfalls: [
        "先序遍历压栈顺序写反，会变成“根右左”。",
        "中序弹栈后要更新 p = p->rightchild，否则会漏右子树。",
        "后序双栈遍历结束后，不要忘记 s2 还要逐个输出。"
      ],
      code: `void preOrder1(tree T) {
    if (T == NULL) return;
    stack<tree> s;
    s.push(T);
    while (!s.empty()) {
        tree p = s.top();
        s.pop();
        cout << p->data << endl;
        if (p->rightchild != NULL) s.push(p->rightchild);
        if (p->leftchild != NULL) s.push(p->leftchild);
    }
}

void inOrder1(tree T) {
    stack<tree> s;
    tree p = T;
    while (p != NULL || !s.empty()) {
        while (p != NULL) {
            s.push(p);
            p = p->leftchild;
        }
        if (!s.empty()) {
            p = s.top();
            s.pop();
            cout << p->data << endl;
            p = p->rightchild;
        }
    }
}

void postOrder1(tree T) {
    if (T == NULL) return;
    stack<tree> s1, s2;
    s1.push(T);
    while (!s1.empty()) {
        tree p = s1.top();
        s1.pop();
        s2.push(p);
        if (p->leftchild != NULL) s1.push(p->leftchild);
        if (p->rightchild != NULL) s1.push(p->rightchild);
    }
    while (!s2.empty()) {
        cout << s2.top()->data << endl;
        s2.pop();
    }
}`
    },
    {
      id: "linkedtree-create-nonrec",
      chapter: "linkedtree",
      title: "进阶：非递归先序建树",
      summary: "用栈保存 (结点, 状态)：0 处理左孩子，1 处理右孩子，2 左右都完成就出栈。",
      points: [
        "根结点先建好并压栈，状态 0。",
        "状态 0：把当前结点状态改成 1，读左孩子；非 # 就建结点并压栈。",
        "状态 1：把状态改成 2，读右孩子；非 # 就建结点并压栈。",
        "状态 2：当前结点左右都处理完，直接 st.pop()。"
      ],
      pitfalls: [
        "读取顺序必须和递归先序完全一致：根、左子树、右子树。",
        "状态改早了或改晚了都可能导致同一孩子被处理两次。",
        "本作业是扩展写法，考试优先掌握递归建树。"
      ],
      code: `void preOrderCreateTree1(tree& T) {
    elemtype data;
    cin >> data;
    if (data == '#') {
        T = NULL;
        return;
    }

    T = new treenode;
    T->data = data;
    T->leftchild = NULL;
    T->rightchild = NULL;

    // pair<结点, 状态>：0 左孩子，1 右孩子，2 完成
    stack<pair<tree, int> > st;
    st.push(make_pair(T, 0));

    while (!st.empty()) {
        tree cur = st.top().first;
        int state = st.top().second;

        if (state == 0) {
            st.top().second = 1;
            cin >> data;
            if (data != '#') {
                cur->leftchild = new treenode;
                cur->leftchild->data = data;
                cur->leftchild->leftchild = NULL;
                cur->leftchild->rightchild = NULL;
                st.push(make_pair(cur->leftchild, 0));
            } else {
                cur->leftchild = NULL;
            }
        } else if (state == 1) {
            st.top().second = 2;
            cin >> data;
            if (data != '#') {
                cur->rightchild = new treenode;
                cur->rightchild->data = data;
                cur->rightchild->leftchild = NULL;
                cur->rightchild->rightchild = NULL;
                st.push(make_pair(cur->rightchild, 0));
            } else {
                cur->rightchild = NULL;
            }
        } else {
            st.pop();
        }
    }
}`
    }
  ]
};
