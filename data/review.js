/* 数据结构 · 期末刷题室 —— 复习要点（按考法整理）
 * 结构：guide 为通用答题方法；cards 按五大模块给出必背公式、步骤和易错点。
 */
(function () {
  const P = (text) => ({ kind: 'p', text });
  const H = (text) => ({ kind: 'h', text });
  const LIST = (items, ordered = false) => ({ kind: 'list', items, ordered });
  const F = (text) => ({ kind: 'formula', text });
  const PRE = (text) => ({ kind: 'pre', text });
  const TABLE = (head, rows) => ({ kind: 'table', head, rows });
  const NOTE = (tone, title, text) => ({ kind: 'note', tone, title, text });

  window.DS_REVIEW = {
    guide: [
      {
        title: '先判断考法',
        body: [
          P('看到题先圈出它要你做哪件事：<strong>说原理、画图、算数值、还是写算法</strong>。不同考法的答题动作不一样。'),
          LIST([
            '简答 / 原理：定义或条件 → 操作步骤 → 指针/方向 → 复杂度或理由。',
            '画图：画操作前后，标清 p、q、top、front、rear、length 这些变化点。',
            '计算：先写公式，再代入，最后写结果和结论。',
            '算法设计：先写类型和边界检查，再写核心循环/递归，最后注明复杂度。'
          ])
        ]
      },
      {
        title: '主观题怎么对照',
        body: [
          P('先自己在纸上写，再看参考答案。只要思路、边界、步骤和复杂度对得上，字句不必完全一样。'),
          P('不会的题在题库里标记为<strong>需再看</strong>，之后用“需再看”筛选反复回炉；已经掌握的题不需要每遍都刷。')
        ]
      },
      {
        title: '最容易丢分的地方',
        body: [
          LIST([
            '下标从 0 还是从 1 开始混用；插入/删除的循环边界写错。',
            '忘记判空、判满；忘记更新 length、top、front、rear。',
            '单链表先改 p->next 还是先改 s->next 写反。',
            '只说“O(n)”，不说明 n 指的是什么、为什么是 O(n)。',
            '画图只画结果，不标变化前后的指针/下标。'
          ])
        ]
      },
      {
        title: '推荐刷题顺序',
        body: [
          LIST([
            '第一遍：按五大模块顺着刷，先自己写再看答案。',
            '第二遍：只刷“需再看”的题。',
            '第三遍：遮住答案，用“刷题”模式随机抽题自测。',
            '考前：只看本页的公式、模板和易错点。'
          ], true)
        ]
      }
    ],
    cards: [
      {
        id: 'r-seqlist',
        section: 'linear',
        title: '顺序表：插入/删除公式与画图',
        tags: ['公式', '画图'],
        questionIds: [1, 2, 6],
        body: [
          H('四个必背结论'),
          F('插入合法位置：1 ≤ i ≤ n+1\n删除合法位置：1 ≤ i ≤ n\n插入平均移动：n/2\n删除平均移动：(n-1)/2'),
          P('插入和删除的时间复杂度都是 <strong>O(n)</strong>；顺序表按位置查找是 <strong>O(1)</strong>。'),
          H('移动方向'),
          LIST([
            '插入：从最后一个元素开始，<strong>从后往前</strong>搬，避免覆盖尚未搬走的元素。',
            '删除：从被删元素后面那个元素开始，<strong>从前往后</strong>（向低下标）搬，把后面的元素逐个补上来。'
          ]),
          H('画图题模板'),
          PRE(`插入第 i 个位置（下标 i-1）：
  1. 画插入前数组，标出 length；
  2. 从 a_n 到 a_i 依次后移，箭头从后往前；
  3. 在空出的下标 i-1 写新元素；
  4. 写插入后的数组和新 length。

删除第 i 个元素：
  1. 画删除前数组，标出被删元素；
  2. 从 a_(i+1) 到 a_n 依次前移；
  3. 写删除后的数组和新 length。`),
          NOTE('warn', '不要丢分', 'length 是有效元素个数，不是数组容量；移动次数要数“被移动的元素个数”，不是比较次数。')
        ]
      },
      {
        id: 'r-linked',
        section: 'linear',
        title: '单链表：指针顺序与头结点',
        tags: ['指针', '头结点', '比较'],
        questionIds: [3, 4, 5, 7],
        body: [
          H('两句最关键的话'),
          PRE(`插入：s->next = p->next;  p->next = s;
删除：p->next = q->next;  free(q);`),
          P('插入时两条语句<strong>不能交换</strong>：先改 p->next 会丢失原来的后继。删除前要判断 p 和 q 是否存在；若维护尾指针且删的是尾结点，还要更新尾指针。'),
          H('头结点'),
          P('头指针 head 指向头结点，head->next 指向第一个数据结点。头结点使第 1 个位置的插入/删除与中间位置操作统一，不用修改 head，也不用单独处理空表。'),
          H('顺序表 vs 单链表'),
          TABLE(['', '顺序表', '单链表'], [
            ['存储', '连续空间', '结点分散，靠 next 连接'],
            ['按位置访问', 'O(1)', 'O(n)'],
            ['插入/删除', '移动元素，O(n)', '已知前驱时改指针 O(1)，找前驱 O(n)'],
            ['空间', '预先分配，可能浪费/需扩容', '按需申请，有指针开销']
          ]),
          P('两种结构删除的 O(n) 含义不同：顺序表慢在<strong>移动元素</strong>，单链表慢在<strong>查找前驱</strong>。'),
          NOTE('info', '判断题提醒', '“单链表删除只需修改一个指针”要补充前提：已知前驱结点；否则单链表不能直接由待删结点找到前驱。')
        ]
      },
      {
        id: 'r-stack',
        section: 'stackqueue',
        title: '栈：top 规则与出栈序列',
        tags: ['栈', '出栈序列'],
        questionIds: [8, 9, 12, 13, 14],
        body: [
          H('两种 top 约定'),
          TABLE(['约定', '栈空', '栈满', '入栈', '出栈'], [
            ['top 指向栈顶元素（初值 -1）', 'top == -1', 'top == MAXSIZE-1', 'top++; elem[top]=x', 'x=elem[top]; top--'],
            ['top 指向栈顶下一个位置（初值 0）', 'top == 0', 'top == MAXSIZE', 'elem[top]=x; top++', 'top--; x=elem[top]']
          ]),
          H('链栈'),
          P('链栈栈顶在表头：入栈是头插，出栈是头删，都是 O(1)；不需要判满，但出栈要判空。'),
          H('判断出栈序列'),
          P('按目标序列依次模拟：要输出的元素如果还没入栈，就先把输入序列中到它为止的元素全部入栈；如果它在栈中但不在栈顶，就说明这个序列不可能。'),
          P('以 1,2,3,4,5 入栈为例：5,4,3,2,1 可以（全部入栈再依次出）；2,4,1,3,5 不可以（输出 2、4 后栈顶是 3，1 被压住）。'),
          NOTE('info', '栈和队列的原则', '栈：后进先出 LIFO；队列：先进先出 FIFO。二者都是操作受限的线性结构。')
        ]
      },
      {
        id: 'r-queue',
        section: 'stackqueue',
        title: '队列：循环队列与链队列',
        tags: ['循环队列', '链队列'],
        questionIds: [10, 11, 13],
        body: [
          H('循环队列的三个公式'),
          F('队空：front == rear\n队满：(rear+1) % MAXSIZE == front\n元素个数：(rear - front + MAXSIZE) % MAXSIZE'),
          P('front 指向队头元素，rear 指向队尾元素的下一个位置；入队先写 <code>Q[rear]</code> 再移动 rear，出队先取 <code>Q[front]</code> 再移动 front，移动都要取模。'),
          H('假溢出'),
          P('普通顺序队列的 front、rear 只增不减，rear 到数组末尾时前面可能有空位，却无法继续入队；循环队列用取模把数组首尾接起来，重复利用空位。'),
          H('链队列'),
          P('front 指向头结点，rear 指向队尾结点。队空：<code>front->next == NULL</code>。出队删的是最后一个结点时，要令 <code>rear = front</code>，否则 rear 会指向已释放的结点。'),
          NOTE('info', '记忆点', '循环队列“少用一个单元”是为了区分队空和队满：否则 front == rear 既可能是空，也可能是满。')
        ]
      },
      {
        id: 'r-tree-formula',
        section: 'tree',
        title: '二叉树：公式与完全二叉树',
        tags: ['公式', '完全二叉树'],
        questionIds: [15, 16],
        body: [
          H('基本公式'),
          F('第 i 层最多 2^(i-1) 个结点\n深度为 k 最多 2^k - 1 个结点\nn0 = n2 + 1\nn = n0 + n1 + n2'),
          H('完全二叉树的结论'),
          F('深度 = floor(log2 n) + 1\nn0 = ceil(n/2)\nn 为偶数时 n1 = 1；n 为奇数时 n1 = 0\nn2 = n - n0 - n1'),
          H('顺序存储下标关系'),
          P('按层序从 <strong>1</strong> 开始编号：双亲 floor(i/2)，左孩子 2i（2i≤n 时存在），右孩子 2i+1（2i+1≤n 时存在）。'),
          P('按层序从 <strong>0</strong> 开始编号：左孩子 2i+1，右孩子 2i+2。做题时先看题目从 0 还是从 1 开始，不要混用。'),
          NOTE('info', '例子', 'n=100：深度 7，n1=1，n0=50，n2=49；n=63：满二叉树，n0=32。')
        ]
      },
      {
        id: 'r-tree-traverse',
        section: 'tree',
        title: '二叉树：遍历与重建',
        tags: ['遍历', '重建'],
        questionIds: [17, 18, 19, 20],
        body: [
          H('三种遍历'),
          PRE(`先序：根 → 左子树 → 右子树
中序：左子树 → 根 → 右子树
后序：左子树 → 右子树 → 根`),
          H('重建二叉树'),
          LIST([
            '先序 + 中序：先序第一个是根；在中序中找到根，左边是左子树，右边是右子树；左右子树递归。',
            '后序 + 中序：后序最后一个是根；同样用中序划分左右子树。',
            '先序 + 后序：不能唯一确定（无法区分左、右孩子）；必须配中序。'
          ]),
          H('数组完全二叉树的遍历'),
          P('下标 i 的左孩子 2i+1、右孩子 2i+2（根从 0 开始）。访问根的时机不同，就得到先/中/后序。'),
          NOTE('info', '检查方法', '把还原出的树再写一遍先序、中序、后序，和目标序列核对；下标题要特别检查最后一层有没有越界。')
        ]
      },
      {
        id: 'r-tree-huffman',
        section: 'tree',
        title: '树：赫夫曼树、编码与 WPL',
        tags: ['Huffman', 'WPL', '前缀编码'],
        questionIds: [21, 22, 23],
        body: [
          H('构造步骤'),
          LIST([
            '把每个带权叶子看成只有根结点的树，放进森林。',
            '每次选根权值最小的两棵树，小的作左子树，大的作右子树，新根权值为两者之和。',
            '把新树放回森林，重复直到只剩一棵树。',
            '约定左分支标 0、右分支标 1（题目另有规定则按题目）。'
          ]),
          H('WPL 与结点数'),
          F('WPL = Σ(叶子权值 × 叶子深度)\n也可以 = Σ(每次合并产生的新结点权值)\nn 个叶子：共 2n-1 个结点，n-1 次合并'),
          H('前缀编码'),
          P('任何一个编码都不是另一个编码的前缀。判断时逐个检查：短码是不是长码的开头。'),
          H('本卷记忆值'),
          LIST([
            '6 个字符（2,4,7,9,11,16）：合并 6、13、20、29、49；WPL=117；编码 a:1000、b:1001、c:101、d:00、e:01、f:11。',
            '权值 1~8：合并 3、6、9、12、15、21、36；WPL=102。'
          ]),
          NOTE('warn', '画树和编码', '先合并的结点通常更深；权值相同时不同合并顺序可能得到不同树形，但最优 WPL 相同。')
        ]
      },
      {
        id: 'r-graph-storage',
        section: 'graph',
        title: '图：存储、度与 DFS/BFS',
        tags: ['邻接矩阵', 'DFS', 'BFS'],
        questionIds: [24, 25, 26],
        body: [
          H('基本数量关系'),
          F('无向完全图：n(n-1)/2 条边\n有向完全图：n(n-1) 条弧\nn 个顶点的连通图至少 n-1 条边\nn 个顶点的生成树有 n-1 条边'),
          H('邻接矩阵'),
          LIST([
            '无向图：矩阵对称（通常对角线为 0）；顶点 i 的度 = 第 i 行（或第 i 列）的 1 的个数。',
            '有向图：第 i 行之和 = 出度；第 i 列之和 = 入度。',
            '空间 O(n²)，与边数无关。'
          ]),
          H('DFS 与 BFS'),
          LIST([
            'DFS：尽可能深入，走不下去再回溯；借助栈/递归。',
            'BFS：按层向外访问，借助队列。',
            '邻接矩阵按编号顺序扫描；邻接表的顺序由建表决定，所以同一个图可能有不同的遍历序列。'
          ]),
          P('G1 的参考结果：DFS 为 v1,v2,v5,v3,v6,v4；BFS 为 v1,v2,v3,v4,v5,v6。'),
          NOTE('info', '矩阵小技巧', '无向边改双向弧后邻接矩阵不变，因为原来 A[i][j]=A[j][i]=1，改完两个 1 都还在。')
        ]
      },
      {
        id: 'r-graph-mst',
        section: 'graph',
        title: '图：Prim 与 Kruskal',
        tags: ['最小生成树', 'Prim', 'Kruskal'],
        questionIds: [27],
        body: [
          H('两种算法'),
          TABLE(['', 'Prim', 'Kruskal'], [
            ['做法', '从一个顶点开始，每次选连接 U 与外部的最小边', '所有边按权值排序，依次选不成环的边'],
            ['关键点', '只考虑跨越 U 的边；每一步更新 U', '用并查集判断是否成环；选够 n-1 条边停止'],
            ['适用', '稠密图（邻接矩阵 O(n²)）', '稀疏图（O(e log e)）']
          ]),
          H('本卷 G2 的结果'),
          P('选中的边：v1–v3(1)、v3–v4(4)、v4–v5(2)、v5–v6(3)、v1–v2(6)，总权值 <strong>16</strong>。'),
          P('本题 G2 的 10 条边权值互不相同，所以最小生成树唯一；一般图的最小生成树不一定唯一。'),
          P('6 个顶点的生成树有 6-1=5 条边。'),
          NOTE('warn', 'Prim 易错', '候选边只能从“一个端点在 U、另一个端点不在 U”的边中选；两个端点都不在 U 的边不能选。')
        ]
      },
      {
        id: 'r-graph-dijkstra',
        section: 'graph',
        title: '图：Dijkstra 最短路径',
        tags: ['Dijkstra', '最短路径'],
        questionIds: [28, 29],
        body: [
          H('算法动作'),
          LIST([
            '维护集合 S（已确定最短路的顶点）和 D 数组（当前最短距离）。',
            '每次选 V-S 中 D 值最小的顶点 u，加入 S。',
            '用 u 的出边松弛：若 D[u]+w(u,v) < D[v]，就更新 D[v] 和前驱。',
            '重复到所有顶点加入 S。'
          ]),
          H('本卷 G3 的结果'),
          TABLE(['终点', '最短路径', '长度'], [
            ['v2', 'v1→v2', '2'],
            ['v3', 'v1→v3', '5'],
            ['v4', 'v1→v3→v4', '6'],
            ['v5', 'v1→v3→v4→v5', '8'],
            ['v6', 'v1→v3→v4→v5→v6', '9']
          ]),
          H('必须记住的限制与判断'),
          P('Dijkstra 要求边权<strong>非负</strong>。邻接矩阵空间 O(n²)，与边数无关；BFS 序列与邻接点顺序有关；MST 不一定唯一；Prim 从不同起点得到的最小生成树总权值相同。'),
          NOTE('info', '检查顺序', 'Dijkstra 的每一步都要先选最小 D，再用该顶点的出边更新其他 D；不要忘记更新前驱。')
        ]
      },
      {
        id: 'r-design-linear',
        section: 'design',
        title: '算法设计：顺序表与链表',
        tags: ['算法模板', '顺序表', '链表'],
        questionIds: [30, 31, 32, 33],
        body: [
          H('顺序表'),
          PRE(`ListInsert(L, i, e):
  1. 判断 1 ≤ i ≤ length+1，判断表未满
  2. 从 j=length-1 到 i-1：elem[j+1] = elem[j]
  3. elem[i-1] = e; length++; return true

ListDelete(L, i, e):
  1. 判断 1 ≤ i ≤ length
  2. e = elem[i-1]
  3. 从 j=i 到 length-1：elem[j-1] = elem[j]
  4. length--; return true`),
          P('两者时间复杂度都是 O(n)，插入平均移动 n/2，删除平均移动 (n-1)/2。'),
          H('带头结点单链表'),
          PRE(`ListInsert_L(L, i, e):
  p=L; j=0
  while (p && j < i-1) { p=p->next; j++; }
  if (!p) return false;
  s = new LNode; s->data=e;
  s->next = p->next; p->next = s;

ListDelete_L(L, i, e):
  p=L; j=0
  while (p->next && j < i-1) { p=p->next; j++; }
  if (!p->next) return false;
  q = p->next; e = q->data;
  p->next = q->next; delete q;`),
          P('链表算法的时间复杂度也是 O(n)，但 O(n) 花在<strong>找第 i-1 个结点</strong>，指针修改是 O(1)。'),
          NOTE('info', '算法设计格式', '建议返回 bool：先做合法性检查，失败返回 false，成功返回 true；并在最后写 O(...)。')
        ]
      },
      {
        id: 'r-design-other',
        section: 'design',
        title: '算法设计：栈、队列与二叉树',
        tags: ['算法模板', '栈', '队列', '遍历'],
        questionIds: [34, 35, 36, 37],
        body: [
          H('链栈'),
          PRE(`Push(top, x):
  s=new SNode; s->data=x; s->next=top; top=s;

Pop(top, x):
  if (top==NULL) return false;
  p=top; x=top->data; top=top->next; delete p; return true;`),
          H('循环队列'),
          PRE(`EnQueue(Q, x):
  if ((Q.rear+1)%MAXSIZE == Q.front) return false;
  Q.data[Q.rear]=x;
  Q.rear=(Q.rear+1)%MAXSIZE; return true;

DeQueue(Q, x):
  if (Q.front==Q.rear) return false;
  x=Q.data[Q.front];
  Q.front=(Q.front+1)%MAXSIZE; return true;`),
          H('链队列'),
          PRE(`EnQueue_L(Q, x):
  s=new QNode; s->data=x; s->next=NULL;
  Q.rear->next=s; Q.rear=s;

DeQueue_L(Q, x):
  if (Q.front->next==NULL) return false;
  p=Q.front->next; x=p->data;
  Q.front->next=p->next;
  if (Q.rear==p) Q.rear=Q.front;
  delete p; return true;`),
          H('二叉树遍历'),
          PRE(`PreOrder(T):              InOrder(T):
  if (T != NULL) {           if (T != NULL) {
    visit(T);                  InOrder(T->lchild);
    PreOrder(T->lchild);       visit(T);
    PreOrder(T->rchild);       InOrder(T->rchild);
  }                          }`),
          P('上述栈/队列操作都是 O(1)，二叉树遍历是 O(n) 时间、O(h) 递归栈。'),
          NOTE('warn', '链队列必查', '删除的若是队尾结点，出队后队列为空，必须令 rear=front。')
        ]
      }
    ]
  };
})();
