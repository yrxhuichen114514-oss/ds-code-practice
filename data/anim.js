/* 数据结构 · 期末刷题室 —— 算法动画与画图答案
 * 这里只放“帧数据”；播放器和画图渲染在 assets/app.js 中。
 * 每个场景有一个 resultIndex，指向该算法的“画图结果”帧。
 */
(function () {
  const arrayFrame = (values, length, caption, highlight = []) => ({
    kind: 'array',
    values: values.slice(),
    length,
    highlight: highlight.slice(),
    caption
  });

  const stackFrame = (items, top, caption) => ({
    kind: 'stack',
    items: items.slice(),
    top,
    caption
  });

  const queueFrame = (cells, front, rear, caption) => ({
    kind: 'queue',
    cells: cells.slice(),
    front,
    rear,
    caption
  });

  const boxesFrame = (items, caption, highlight = [], label = '当前森林根权值') => ({
    kind: 'boxes',
    items: items.slice(),
    highlight: highlight.slice(),
    label,
    caption
  });

  const listNode = (id, label, sub, x, y, extra = {}) => ({ id, label, sub, x, y, ...extra });
  const link = (from, to, active = false) => ({ from, to, active });
  const pointer = (name, to, dx = 0) => ({ name, to, dx });
  const listFrame = (nodes, links, caption, pointers = [], emptyText = '') => ({
    kind: 'list',
    nodes,
    links,
    pointers,
    caption,
    emptyText
  });

  const treeFrame = (figure, visited, current, output, caption) => ({
    kind: 'tree',
    figure,
    visited: visited.slice(),
    current,
    output: output.slice(),
    caption
  });

  const graphState = (figure, state, caption) => ({
    kind: 'graph',
    figure,
    caption,
    ...state
  });

  const dijkstraFrame = (figure, state, dist, prev, caption) => ({
    kind: 'dijkstra',
    figure,
    caption,
    dist: { ...dist },
    prev: { ...prev },
    ...state
  });

  const treeOrder = {
    pre: ['A', 'B', 'D', 'H', 'I', 'E', 'J', 'K', 'C', 'F', 'L', 'G'],
    in: ['H', 'D', 'I', 'B', 'J', 'E', 'K', 'A', 'L', 'F', 'C', 'G'],
    post: ['H', 'I', 'D', 'J', 'K', 'E', 'B', 'L', 'F', 'G', 'C', 'A']
  };

  function traversalFrames(name, order, intro) {
    const frames = [
      treeFrame('q17tree', [], null, [], intro)
    ];
    order.forEach((label, index) => {
      const visited = order.slice(0, index + 1);
      frames.push(
        treeFrame(
          'q17tree',
          visited,
          label,
          visited,
          index === order.length - 1
            ? name + '完成，序列：' + visited.join(' ')
            : name + '：访问 ' + label
        )
      );
    });
    return frames;
  }

  function seqInsertFrames() {
    let values = ['a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 'a8', ''];
    const frames = [arrayFrame(values, 8, '初始：length=8，a1～a8 存在下标 0～7 中。')];
    for (let i = 7; i >= 3; i -= 1) {
      const moved = values[i];
      values = values.slice();
      values[i + 1] = moved;
      values[i] = '';
      frames.push(
        arrayFrame(values, 8, moved + ' 后移到下标 ' + (i + 1) + '，空出下标 ' + i + '。', [i, i + 1])
      );
    }
    values = values.slice();
    values[3] = 'X';
    frames.push(arrayFrame(values, 9, '把 X 写入下标 3，length 变为 9。画图结果：插入完成。', [3]));
    return frames;
  }

  function seqDeleteFrames() {
    let values = ['a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', ''];
    const frames = [
      arrayFrame(values, 7, '初始：length=7，a1～a7 存在下标 0～6 中。'),
      arrayFrame(values, 7, '定位第 3 个元素 a3（下标 2）。', [2])
    ];
    for (let i = 3; i <= 6; i += 1) {
      values = values.slice();
      values[i - 1] = values[i];
      values[i] = '';
      frames.push(
        arrayFrame(values, 7, 'a' + (i + 1) + ' 前移到下标 ' + (i - 1) + '。', [i - 1, i])
      );
    }
    frames.push(arrayFrame(values, 6, 'length--，删除完成。画图结果：length=6，a3 已删除。'));
    return frames;
  }

  function linkedInsertFrames() {
    const base = [
      listNode('p', 'p', '第 i-1 个', 165, 105),
      listNode('q', 'q', '原来的第 i 个', 500, 105),
      listNode('s', 's', '新结点', 332, 228)
    ];
    const baseS = base.map((node) => ({ ...node }));
    baseS[2].detached = true;
    return [
      listFrame(baseS, [link('p', 'q')], '找到第 i-1 个结点 p，申请新结点 s（还没有接入）。'),
      listFrame(
        base,
        [link('p', 'q'), link('s', 'q', true)],
        '① s->next = p->next：让 s 先接上 q。'
      ),
      listFrame(
        base,
        [link('p', 's', true), link('s', 'q')],
        '② p->next = s：p 跳过 q，指向 s。'
      ),
      listFrame(
        [
          listNode('p', 'p', '第 i-1 个', 165, 105),
          listNode('s', 's', '新结点', 332, 105),
          listNode('q', 'q', '原来的第 i 个', 500, 105)
        ],
        [link('p', 's'), link('s', 'q')],
        '插入完成：p → s → q。画图结果：两条指针语句的顺序不能反。'
      )
    ];
  }

  function linkedDeleteFrames() {
    return [
      listFrame(
        [
          listNode('p', 'p', '第 i-1 个', 165, 105),
          listNode('q', 'q', '待删结点', 332, 105),
          listNode('r', 'r', '第 i+1 个', 500, 105)
        ],
        [link('p', 'q'), link('q', 'r')],
        '找到 p（第 i-1 个结点），q = p->next 指向待删结点。'
      ),
      listFrame(
        [
          listNode('p', 'p', '第 i-1 个', 165, 105),
          listNode('q', 'q', '待删结点', 332, 228, { detached: true }),
          listNode('r', 'r', '第 i+1 个', 500, 105)
        ],
        [link('p', 'r', true)],
        'p->next = q->next：让 p 直接指向 r，跳过 q。'
      ),
      listFrame(
        [
          listNode('p', 'p', '第 i-1 个', 165, 105),
          listNode('q', 'q', '已释放', 332, 228, { detached: true }),
          listNode('r', 'r', '第 i+1 个', 500, 105)
        ],
        [link('p', 'r')],
        '释放 q，删除完成：p → r。画图结果：最后改 p->next，再释放 q。'
      )
    ];
  }

  function chainNodes(labels) {
    return labels.map((label, index) =>
      listNode('n' + label, label, '', 185 + index * 145, 145)
    );
  }

  function chainLinks(labels) {
    const links = [];
    for (let i = 0; i < labels.length - 1; i += 1) {
      links.push(link('n' + labels[i], 'n' + labels[i + 1]));
    }
    return links;
  }

  function chainStackFrame(labels, caption) {
    return listFrame(
      chainNodes(labels),
      chainLinks(labels),
      caption,
      labels.length ? [pointer('top', 'n' + labels[0])] : [],
      labels.length ? '' : 'top = NULL（空栈）'
    );
  }

  function chainQueueFrame(nodes, links, frontTo, rearTo, caption) {
    return listFrame(
      nodes,
      links,
      caption,
      [pointer('front', frontTo), pointer('rear', rearTo)]
    );
  }

  const seqInsert = seqInsertFrames();
  const seqDelete = seqDeleteFrames();
  const linkedInsert = linkedInsertFrames();
  const linkedDelete = linkedDeleteFrames();
  const treePre = traversalFrames('先序遍历（根—左—右）', treeOrder.pre, '从根 A 开始按先序遍历。');
  const treeIn = traversalFrames('中序遍历（左—根—右）', treeOrder.in, '从根 A 开始按中序遍历。');
  const treePost = traversalFrames('后序遍历（左—右—根）', treeOrder.post, '从根 A 开始按后序遍历。');

  const linkedStackFrames = [
    chainStackFrame([], '空栈：top = NULL。'),
    chainStackFrame(['1'], 'Push(1)：新结点 1 成为栈顶。'),
    chainStackFrame(['2', '1'], 'Push(2)：2 成为新栈顶，next 指向 1。'),
    chainStackFrame(['3', '2', '1'], 'Push(3)：栈顶为 3。画图结果：top → 3 → 2 → 1。'),
    chainStackFrame(['2', '1'], 'Pop：top 下移到 2，释放 3。')
  ];

  const linkedQueueHead = () => [listNode('head', 'head', '头结点', 170, 135)];
  const linkedQueueFrames = [
    chainQueueFrame(linkedQueueHead(), [], 'head', 'head', '空队列：front = rear = 头结点，front->next = NULL。'),
    chainQueueFrame(
      [...linkedQueueHead(), listNode('A', 'A', '', 350, 135)],
      [link('head', 'A')],
      'head',
      'A',
      'EnQueue(A)：头结点后接 A，rear 指向 A。'
    ),
    chainQueueFrame(
      [...linkedQueueHead(), listNode('A', 'A', '', 350, 135), listNode('B', 'B', '', 520, 135)],
      [link('head', 'A'), link('A', 'B')],
      'head',
      'B',
      'EnQueue(B)：rear 指向 B。'
    ),
    chainQueueFrame(
      [...linkedQueueHead(), listNode('B', 'B', '', 350, 135)],
      [link('head', 'B')],
      'head',
      'B',
      'DeQueue：删 A，front 仍指头结点，队头 B，rear 指 B。'
    ),
    chainQueueFrame(
      linkedQueueHead(),
      [],
      'head',
      'head',
      '再删 B：删的是队尾，队列空了，必须 rear = front。'
    )
  ];

  const circularCells = () => Array(10).fill('');
  const circularQueueFrames = [];
  let cells = circularCells();
  circularQueueFrames.push(queueFrame(cells, 0, 0, '初始：front = rear = 0，队列为空。'));
  let rear = 0;
  'ABCDE'.split('').forEach((letter) => {
    cells = cells.slice();
    cells[rear] = letter;
    rear += 1;
    circularQueueFrames.push(
      queueFrame(cells, 0, rear, '入队 ' + letter + '：Q[' + (rear - 1) + '] = ' + letter + '，rear 后移。')
    );
  });
  let front = 0;
  for (let i = 0; i < 2; i += 1) {
    cells = cells.slice();
    cells[front] = '';
    front += 1;
    circularQueueFrames.push(
      queueFrame(cells, front, rear, '出队：front 后移，剩余 ' + 5 - (i + 1) + ' 个元素。')
    );
  }
  circularQueueFrames.push(
    queueFrame(cells, 2, 5, '画图结果：front=2，rear=5，剩余 C、D、E，共 3 个，队头 C。')
  );

  const stackFrames = [
    stackFrame([], -1, '空栈：top = -1。'),
    stackFrame(['A'], 0, 'Push A：top 先加 1，再写入 A。'),
    stackFrame(['A', 'B'], 1, 'Push B：top=1，B 是栈顶。'),
    stackFrame(['A', 'B', 'C'], 2, 'Push C：top=2，栈顶是 C。'),
    stackFrame(['A', 'B'], 1, 'Pop：读出 C，再 top--，top=1，栈顶变成 B。')
  ];

  const huffmanFrames = [
    boxesFrame([2, 4, 7, 9, 11, 16], '初始森林：每个字符是一棵只有根的树。'),
    boxesFrame([2, 4, 7, 9, 11, 16], '选最小的 2 和 4 合并，新结点权值为 6。', [0, 1]),
    boxesFrame([6, 7, 9, 11, 16], '森林根权值更新为 6、7、9、11、16。', [0]),
    boxesFrame([6, 7, 9, 11, 16], '选最小的 6 和 7 合并，新结点权值为 13。', [0, 1]),
    boxesFrame([9, 11, 13, 16], '森林根权值更新为 9、11、13、16。', [2]),
    boxesFrame([9, 11, 13, 16], '选最小的 9 和 11 合并，新结点权值为 20。', [0, 1]),
    boxesFrame([13, 16, 20], '森林根权值更新为 13、16、20。', [2]),
    boxesFrame([13, 16, 20], '选最小的 13 和 16 合并，新结点权值为 29。', [0, 1]),
    boxesFrame([20, 29], '森林根权值更新为 20、29。', [1]),
    boxesFrame([20, 29], '选最小的 20 和 29 合并，新结点权值为 49。', [0, 1]),
    boxesFrame([49], '只剩一个根结点 49，构造完成。', [0]),
    treeFrame('q21tree', [], null, [], '画图结果：赫夫曼树（左 0、右 1），WPL = 117。')
  ];

  const dfsFrames = [
    graphState('g1', { visited: [], current: null, frontierLabel: '递归栈', frontier: ['v1'] }, '从 v1 出发，访问邻接点按编号从小到大。'),
    graphState('g1', { visited: ['v1'], current: 'v1', output: ['v1'], frontierLabel: '递归栈', frontier: ['v1'] }, '访问 v1，继续深入 v2。'),
    graphState('g1', { visited: ['v1', 'v2'], current: 'v2', output: ['v1', 'v2'], frontierLabel: '递归栈', frontier: ['v1', 'v2'] }, '访问 v2，经 v5 继续。'),
    graphState('g1', { visited: ['v1', 'v2', 'v5'], current: 'v5', output: ['v1', 'v2', 'v5'], frontierLabel: '递归栈', frontier: ['v1', 'v2', 'v5'] }, '访问 v5，继续深入 v3。'),
    graphState('g1', { visited: ['v1', 'v2', 'v5', 'v3'], current: 'v3', output: ['v1', 'v2', 'v5', 'v3'], frontierLabel: '递归栈', frontier: ['v1', 'v2', 'v5', 'v3'] }, '访问 v3，没有未访问邻接点，回溯到 v5。'),
    graphState('g1', { visited: ['v1', 'v2', 'v5', 'v3', 'v6'], current: 'v6', output: ['v1', 'v2', 'v5', 'v3', 'v6'], frontierLabel: '递归栈', frontier: ['v1', 'v2', 'v5', 'v6'] }, '从 v5 转向 v6，继续深入 v4。'),
    graphState('g1', { visited: ['v1', 'v2', 'v5', 'v3', 'v6', 'v4'], current: 'v4', output: ['v1', 'v2', 'v5', 'v3', 'v6', 'v4'], frontierLabel: '递归栈', frontier: ['v1', 'v2', 'v5', 'v6', 'v4'] }, '访问 v4，DFS 完成。画图结果：v1,v2,v5,v3,v6,v4。')
  ];

  const bfsFrames = [
    graphState('g1', { visited: [], current: null, frontierLabel: '队列', frontier: ['v1'] }, '从 v1 出发，v1 入队。'),
    graphState('g1', { visited: ['v1'], current: 'v1', output: ['v1'], frontierLabel: '队列', frontier: ['v2', 'v3', 'v4'] }, '出队 v1，v2、v3、v4 入队。'),
    graphState('g1', { visited: ['v1', 'v2'], current: 'v2', output: ['v1', 'v2'], frontierLabel: '队列', frontier: ['v3', 'v4', 'v5'] }, '出队 v2，v5 入队。'),
    graphState('g1', { visited: ['v1', 'v2', 'v3'], current: 'v3', output: ['v1', 'v2', 'v3'], frontierLabel: '队列', frontier: ['v4', 'v5'] }, '出队 v3，邻接点都已访问。'),
    graphState('g1', { visited: ['v1', 'v2', 'v3', 'v4'], current: 'v4', output: ['v1', 'v2', 'v3', 'v4'], frontierLabel: '队列', frontier: ['v5', 'v6'] }, '出队 v4，v6 入队。'),
    graphState('g1', { visited: ['v1', 'v2', 'v3', 'v4', 'v5'], current: 'v5', output: ['v1', 'v2', 'v3', 'v4', 'v5'], frontierLabel: '队列', frontier: ['v6'] }, '出队 v5，邻接点都已访问。'),
    graphState('g1', { visited: ['v1', 'v2', 'v3', 'v4', 'v5', 'v6'], current: 'v6', output: ['v1', 'v2', 'v3', 'v4', 'v5', 'v6'], frontierLabel: '队列', frontier: [] }, '出队 v6，BFS 完成。画图结果：v1,v2,v3,v4,v5,v6。')
  ];

  const primFrames = [
    graphState('g2', { visited: ['v1'], current: 'v1', selected: [], frontierLabel: 'U', frontier: ['v1'] }, '从 v1 出发，U={v1}。'),
    graphState('g2', { visited: ['v1', 'v3'], current: 'v3', selected: [['v1', 'v3']], active: ['v1', 'v3'], frontierLabel: 'U', frontier: ['v1', 'v3'] }, '选 v1–v3（权值 1），U={v1,v3}。'),
    graphState('g2', { visited: ['v1', 'v3', 'v4'], current: 'v4', selected: [['v1', 'v3'], ['v3', 'v4']], active: ['v3', 'v4'], frontierLabel: 'U', frontier: ['v1', 'v3', 'v4'] }, '选 v3–v4（权值 4），U={v1,v3,v4}。'),
    graphState('g2', { visited: ['v1', 'v3', 'v4', 'v5'], current: 'v5', selected: [['v1', 'v3'], ['v3', 'v4'], ['v4', 'v5']], active: ['v4', 'v5'], frontierLabel: 'U', frontier: ['v1', 'v3', 'v4', 'v5'] }, '选 v4–v5（权值 2），U={v1,v3,v4,v5}。'),
    graphState('g2', { visited: ['v1', 'v3', 'v4', 'v5', 'v6'], current: 'v6', selected: [['v1', 'v3'], ['v3', 'v4'], ['v4', 'v5'], ['v5', 'v6']], active: ['v5', 'v6'], frontierLabel: 'U', frontier: ['v1', 'v3', 'v4', 'v5', 'v6'] }, '选 v5–v6（权值 3），U={v1,v3,v4,v5,v6}。'),
    graphState('g2', { visited: ['v1', 'v2', 'v3', 'v4', 'v5', 'v6'], current: 'v2', selected: [['v1', 'v3'], ['v3', 'v4'], ['v4', 'v5'], ['v5', 'v6'], ['v1', 'v2']], active: ['v1', 'v2'], frontierLabel: 'U', frontier: ['v1', 'v2', 'v3', 'v4', 'v5', 'v6'] }, '选 v1–v2（权值 6），全部并入。'),
    graphState('mst2', {}, '画图结果：最小生成树（共 5 条边，权值之和 16）。')
  ];

  const kruskalEdges = [
    ['v1', 'v3', 1, true, '不成环'],
    ['v4', 'v5', 2, true, '不成环'],
    ['v5', 'v6', 3, true, '不成环'],
    ['v3', 'v4', 4, true, '连接两个连通块'],
    ['v1', 'v4', 5, false, '与 v1–v3、v3–v4 构成环'],
    ['v1', 'v2', 6, true, '不成环'],
    ['v2', 'v3', 7, false, '会构成环'],
    ['v2', 'v6', 8, false, '会构成环'],
    ['v1', 'v5', 9, false, '会构成环'],
    ['v1', 'v6', 10, false, '会构成环']
  ];
  const kruskalFrames = [];
  let selected = [];
  let rejected = [];
  kruskalEdges.forEach(([a, b, w, chosen, reason], index) => {
    if (chosen) selected = [...selected, [a, b]];
    else rejected = [...rejected, [a, b]];
    kruskalFrames.push(
      graphState(
        'g2',
        {
          visited: [],
          current: null,
          selected: selected.map((edge) => edge.slice()),
          rejected: rejected.map((edge) => edge.slice()),
          active: [a, b]
        },
        '第 ' + (index + 1) + ' 条：' + a + '–' + b + '（权值 ' + w + '）' +
          (chosen ? '选入' : '舍弃') +
          '。' +
          reason +
          '。已选 ' +
          selected.length +
          ' 条。'
      )
    );
  });
  kruskalFrames.push(
    graphState('mst2', {}, '画图结果：最小生成树（共 5 条边，权值之和 16）。')
  );

  const dijkstraFrames = [
    dijkstraFrame(
      'g3',
      { visited: ['v1'], current: 'v1' },
      { v1: 0, v2: 2, v3: 5, v4: 10, v5: '∞', v6: '∞' },
      { v1: '—', v2: 'v1', v3: 'v1', v4: 'v1', v5: '—', v6: '—' },
      '初始：D[v2]=2、D[v3]=5、D[v4]=10，其余为 ∞。'
    ),
    dijkstraFrame(
      'g3',
      { visited: ['v1', 'v2'], current: 'v2' },
      { v1: 0, v2: 2, v3: 5, v4: 9, v5: '∞', v6: '∞' },
      { v1: '—', v2: 'v1', v3: 'v1', v4: 'v2', v5: '—', v6: '—' },
      '选 D 最小的 v2（2），用 v2 松弛 v4：10 → 9，前驱改为 v2。'
    ),
    dijkstraFrame(
      'g3',
      { visited: ['v1', 'v2', 'v3'], current: 'v3' },
      { v1: 0, v2: 2, v3: 5, v4: 6, v5: 9, v6: '∞' },
      { v1: '—', v2: 'v1', v3: 'v1', v4: 'v3', v5: 'v3', v6: '—' },
      '选 v3（5），松弛 v4（9 → 6）、v5（∞ → 9）。'
    ),
    dijkstraFrame(
      'g3',
      { visited: ['v1', 'v2', 'v3', 'v4'], current: 'v4' },
      { v1: 0, v2: 2, v3: 5, v4: 6, v5: 8, v6: 12 },
      { v1: '—', v2: 'v1', v3: 'v1', v4: 'v3', v5: 'v4', v6: 'v4' },
      '选 v4（6），松弛 v5（9 → 8）、v6（∞ → 12）。'
    ),
    dijkstraFrame(
      'g3',
      { visited: ['v1', 'v2', 'v3', 'v4', 'v5'], current: 'v5' },
      { v1: 0, v2: 2, v3: 5, v4: 6, v5: 8, v6: 9 },
      { v1: '—', v2: 'v1', v3: 'v1', v4: 'v3', v5: 'v4', v6: 'v5' },
      '选 v5（8），松弛 v6（12 → 9）。'
    ),
    dijkstraFrame(
      'g3',
      { visited: ['v1', 'v2', 'v3', 'v4', 'v5', 'v6'], current: 'v6' },
      { v1: 0, v2: 2, v3: 5, v4: 6, v5: 8, v6: 9 },
      { v1: '—', v2: 'v1', v3: 'v1', v4: 'v3', v5: 'v4', v6: 'v5' },
      '选入 v6（9），求解完成。画图结果：最短路径表见下方 D / 前驱。'
    )
  ];

  window.DS_ANIM = {
    meta: {
      version: '1.0.0',
      updated: '2026-12-24'
    },
    scenarios: [
      {
        id: 'seq-insert',
        title: '顺序表插入',
        shortTitle: '插入',
        section: 'linear',
        questionNumbers: [1],
        description: '在 length=8 的顺序表第 4 个位置插入 X，观察元素从后往前后移。',
        frames: seqInsert,
        resultIndex: seqInsert.length - 1
      },
      {
        id: 'seq-delete',
        title: '顺序表删除',
        shortTitle: '删除',
        section: 'linear',
        questionNumbers: [2],
        description: '删除 length=7 的顺序表第 3 个元素，观察后续元素从前往前移。',
        frames: seqDelete,
        resultIndex: seqDelete.length - 1
      },
      {
        id: 'linked-insert',
        title: '单链表插入',
        shortTitle: '插入',
        section: 'linear',
        questionNumbers: [3],
        description: '找到第 i-1 个结点 p，让 s 先接上 q，再让 p 指向 s。',
        frames: linkedInsert,
        resultIndex: linkedInsert.length - 1
      },
      {
        id: 'linked-delete',
        title: '单链表删除',
        shortTitle: '删除',
        section: 'linear',
        questionNumbers: [4],
        description: '找到 p 和 q，让 p 跳过 q，再释放 q。',
        frames: linkedDelete,
        resultIndex: linkedDelete.length - 1
      },
      {
        id: 'stack-ops',
        title: '顺序栈入栈/出栈',
        shortTitle: '入栈/出栈',
        section: 'stackqueue',
        questionNumbers: [8],
        description: 'top 指向栈顶元素，依次入栈 A、B、C，再出栈一次。',
        frames: stackFrames,
        resultIndex: 3
      },
      {
        id: 'linked-stack',
        title: '链栈入栈/出栈',
        shortTitle: '入栈/出栈',
        section: 'stackqueue',
        questionNumbers: [9],
        description: '栈顶在链表表头，依次入栈 1、2、3，再出栈一次。',
        frames: linkedStackFrames,
        resultIndex: 3
      },
      {
        id: 'circular-queue',
        title: '循环队列入队/出队',
        shortTitle: '入队/出队',
        section: 'stackqueue',
        questionNumbers: [10],
        description: 'MAXSIZE=10，依次入队 A～E，再出队 2 个元素。',
        frames: circularQueueFrames,
        resultIndex: circularQueueFrames.length - 1
      },
      {
        id: 'linked-queue',
        title: '链队列入队/出队',
        shortTitle: '入队/出队',
        section: 'stackqueue',
        questionNumbers: [11],
        description: '依次入队 A、B，再出队一次；继续出队到空，观察 rear 复位。',
        frames: linkedQueueFrames,
        resultIndex: 3
      },
      {
        id: 'tree-preorder',
        title: '二叉树先序遍历',
        shortTitle: '先序',
        section: 'tree',
        questionNumbers: [17],
        description: '根 → 左子树 → 右子树，在 12 个结点的完全二叉树上演示。',
        frames: treePre,
        resultIndex: treePre.length - 1
      },
      {
        id: 'tree-inorder',
        title: '二叉树中序遍历',
        shortTitle: '中序',
        section: 'tree',
        questionNumbers: [17],
        description: '左子树 → 根 → 右子树，在 12 个结点的完全二叉树上演示。',
        frames: treeIn,
        resultIndex: treeIn.length - 1
      },
      {
        id: 'tree-postorder',
        title: '二叉树后序遍历',
        shortTitle: '后序',
        section: 'tree',
        questionNumbers: [17],
        description: '左子树 → 右子树 → 根，在 12 个结点的完全二叉树上演示。',
        frames: treePost,
        resultIndex: treePost.length - 1
      },
      {
        id: 'huffman-build',
        title: '赫夫曼树构造',
        shortTitle: '构造',
        section: 'tree',
        questionNumbers: [21],
        description: '权值 2、4、7、9、11、16，每次合并最小的两棵树，再合并到只剩一棵。',
        frames: huffmanFrames,
        resultIndex: huffmanFrames.length - 1
      },
      {
        id: 'dfs-g1',
        title: '无向图 G1 的 DFS',
        shortTitle: 'DFS',
        section: 'graph',
        questionNumbers: [26],
        description: '从 v1 出发，邻接点按编号从小到大，深度优先遍历 G1。',
        frames: dfsFrames,
        resultIndex: dfsFrames.length - 1
      },
      {
        id: 'bfs-g1',
        title: '无向图 G1 的 BFS',
        shortTitle: 'BFS',
        section: 'graph',
        questionNumbers: [26],
        description: '从 v1 出发，邻接点按编号从小到大，广度优先遍历 G1。',
        frames: bfsFrames,
        resultIndex: bfsFrames.length - 1
      },
      {
        id: 'prim-g2',
        title: 'G2 的 Prim 最小生成树',
        shortTitle: 'Prim',
        section: 'graph',
        questionNumbers: [27],
        description: '从 v1 出发，每次从连接 U 与外部的边中选权值最小的边。',
        frames: primFrames,
        resultIndex: primFrames.length - 1
      },
      {
        id: 'kruskal-g2',
        title: 'G2 的 Kruskal 最小生成树',
        shortTitle: 'Kruskal',
        section: 'graph',
        questionNumbers: [27],
        description: '按权值从小到大考察每条边，不成环就选入。',
        frames: kruskalFrames,
        resultIndex: kruskalFrames.length - 1
      },
      {
        id: 'dijkstra-g3',
        title: 'G3 的 Dijkstra 最短路径',
        shortTitle: 'Dijkstra',
        section: 'graph',
        questionNumbers: [28],
        description: '从 v1 出发，每次选 D 值最小的顶点加入 S，并用其出边松弛。',
        frames: dijkstraFrames,
        resultIndex: dijkstraFrames.length - 1
      }
    ],
    extraResults: [
      {
        id: 'result-q16',
        title: '10 个结点的完全二叉树',
        section: 'tree',
        questionNumbers: [16],
        figure: 'q16tree'
      },
      {
        id: 'result-q18',
        title: '先序 + 中序还原的二叉树',
        section: 'tree',
        questionNumbers: [18],
        figure: 'q18tree'
      },
      {
        id: 'result-q19',
        title: '中序 + 后序还原的二叉树',
        section: 'tree',
        questionNumbers: [19],
        figure: 'q19tree'
      },
      {
        id: 'result-q20',
        title: '先序 A B C、中序 B A C 还原',
        section: 'tree',
        questionNumbers: [20],
        figure: 'q20tree'
      },
      {
        id: 'result-q23',
        title: '8 个叶子的赫夫曼树',
        section: 'tree',
        questionNumbers: [23],
        figure: 'q23tree'
      }
    ]
  };
})();
