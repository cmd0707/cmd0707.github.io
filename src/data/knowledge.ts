// 新增知识点：追加唯一 id、学科、原理、易错点及可选代码；recallRanges 指定自测遮罩的行号闭区间，从 1 开始。
export type SubjectId = 'ds' | 'os' | 'cn' | 'co';

export interface Subject {
  id: SubjectId;
  name: string;
  shortName: string;
  icon: string;
  color: string;
}

export interface KnowledgePoint {
  id: string;
  subject: SubjectId;
  chapter: string;
  title: string;
  shortTitle: string;
  summary: string;
  content: string[];
  pitfalls: string[];
  code?: string;
  language?: string;
  recallRanges?: [number, number][];
}

export const subjects: Subject[] = [
  { id: 'ds', name: '数据结构', shortName: '数据结构', icon: '树', color: '#0F9D8A' },
  { id: 'os', name: '操作系统', shortName: '操作系统', icon: '程', color: '#37A58C' },
  { id: 'cn', name: '计算机网络', shortName: '计算机网络', icon: '网', color: '#429EB4' },
  { id: 'co', name: '计算机组成原理', shortName: '计算机组成', icon: '芯', color: '#65B89D' },
];

export const knowledgePoints: KnowledgePoint[] = [
  {
    id: 'ds-tree',
    subject: 'ds',
    chapter: '树与二叉树',
    title: '树与二叉树的性质及遍历',
    shortTitle: '树与二叉树遍历',
    summary: '二叉树通过左右子树的递归结构组织数据，遍历顺序决定根结点的访问时机。',
    content: [
      '非空树有 n 个结点时恰有 n−1 条边；非空二叉树中，叶子数 n₀ 与度为 2 的结点数 n₂ 满足 n₀=n₂+1，与树是否完全无关。',
      '根所在层为第 1 层时，第 i 层至多有 2^(i−1) 个结点，高度 h 的二叉树至多有 2^h−1 个结点；含 n 个结点的完全二叉树高度为 ⌊log₂n⌋+1。',
      '先序为根、左、右，中序为左、根、右，后序为左、右、根，层序使用队列；遍历时间均为 O(n)，递归遍历的辅助栈空间为 O(h)。',
    ],
    pitfalls: [
      '二叉树并不是度为 2 的普通有序树：即使只有一个孩子，也必须区分左孩子和右孩子。',
      '结点标识互不相同时，中序配合先序或后序可唯一还原二叉树；先序加后序一般不能唯一确定。',
    ],
    code: `#include <vector>

struct Node {
    int value;
    Node* left = nullptr;
    Node* right = nullptr;
};

void preorder(const Node* root, std::vector<int>& order) {
    if (root == nullptr) return;
    order.push_back(root->value);
    preorder(root->left, order);
    preorder(root->right, order);
}`,
    language: 'C++',
    recallRanges: [[10, 10], [11, 13]],
  },
  {
    id: 'ds-graph',
    subject: 'ds',
    chapter: '图',
    title: '图的深度优先与广度优先遍历',
    shortTitle: '图的深广度遍历',
    summary: 'DFS 沿路径深入后回溯，BFS 按距离起点的边数逐层扩展。',
    content: [
      'DFS 使用递归栈或显式栈，BFS 使用队列；访问标记用于防止环和多条路径导致同一顶点重复进入待处理集合。',
      '邻接表实现遍历的时间复杂度为 O(V+E)，邻接矩阵实现为 O(V²)；非连通图需要从每个尚未访问的顶点继续启动遍历。',
      'BFS 首次发现顶点时得到从起点到它的最少边数，适用于无权图或各边权相同的最短路径；DFS 可用于构造遍历森林、检测环等。',
    ],
    pitfalls: [
      'BFS 应在入队时标记已访问，而不是出队时标记，否则同一顶点可能被多次入队。',
      '遍历序列受起点与邻接点扫描顺序影响；BFS 不能直接解决一般带权图的最短路径。',
    ],
    code: `#include <queue>
#include <vector>

std::vector<int> bfsAll(const std::vector<std::vector<int>>& adj) {
    std::vector<bool> visited(adj.size(), false);
    std::vector<int> order;
    std::queue<int> q;
    for (int start = 0; start < static_cast<int>(adj.size()); ++start) {
        if (visited[start]) continue;
        visited[start] = true;
        q.push(start);
        while (!q.empty()) {
            int u = q.front();
            q.pop();
            order.push_back(u);
            for (int v : adj[u]) {
                if (visited[v]) continue;
                visited[v] = true;
                q.push(v);
            }
        }
    }
    return order;
}`,
    language: 'C++',
    recallRanges: [[9, 11], [13, 19]],
  },
  {
    id: 'ds-avl',
    subject: 'ds',
    chapter: '查找',
    title: 'AVL 树的平衡因子与旋转',
    shortTitle: 'AVL树平衡旋转',
    summary: 'AVL 树用局部旋转维护左右子树高度差，从而保证查找、插入和删除为 O(log n)。',
    content: [
      'AVL 树首先是二叉排序树；定义平衡因子 BF=h(左)−h(右)，每个结点必须满足 BF∈{−1,0,1}，空树高度可约定为 0。',
      '插入后沿祖先链更新高度，在最低失衡结点处调整：LL 右旋、RR 左旋、LR 先左旋左孩子再右旋、RL 先右旋右孩子再左旋。',
      '旋转保持中序序列不变，必须先更新旋转后下层结点的高度，再更新新根；删除后的高度下降可能使多个祖先依次失衡，需要继续向上检查。',
    ],
    pitfalls: [
      'LL、LR 等类型取决于失衡结点到新增结点的路径，不是凭结点值或图形的倾斜方向判断。',
      '插入修复最低失衡子树即可恢复其原高度；删除不一定只需一次调整，且可能出现重侧孩子 BF=0。',
    ],
    code: `右旋(y):
    x = y.left
    middle = x.right
    x.right = y
    y.left = middle
    更新高度(y)
    更新高度(x)
    return x

插入后调整(z):
    更新高度(z)
    if BF(z) > 1:
        if BF(z.left) < 0:
            z.left = 左旋(z.left)
        return 右旋(z)
    if BF(z) < -1:
        if BF(z.right) > 0:
            z.right = 右旋(z.right)
        return 左旋(z)
    return z`,
    language: '伪代码',
    recallRanges: [[2, 7], [11, 19]],
  },
  {
    id: 'ds-huffman',
    subject: 'ds',
    chapter: '树与二叉树',
    title: '哈夫曼树与最优前缀编码',
    shortTitle: '哈夫曼前缀编码',
    summary: '哈夫曼算法反复合并最小权值，构造带权路径长度最小的二叉前缀编码树。',
    content: [
      '每个符号作为一个带权叶子，每次取权值最小的两棵树合并，父结点权值为二者之和；n≥2 时最终有 n 个叶子、n−1 个内部结点。',
      '带权路径长度 WPL=Σ(wᵢ×lᵢ)，其中 lᵢ 是根到叶子的边数；WPL 也等于所有内部结点权值之和，哈夫曼树使给定叶权的 WPL 最小。',
      '左边记 0、右边记 1，根到叶子的比特串就是编码；叶子不可能是另一个叶子的祖先，因此编码无前缀歧义；最小堆构造时间为 O(n log n)。',
    ],
    pitfalls: [
      '权值相同的结点选择次序、左右孩子安排可不同，所以哈夫曼树和编码不唯一，但最优 WPL 相同。',
      'WPL 只计算叶子权值乘路径长度，不把内部结点再作为叶子计入；只有一个符号时需另行约定编码，如 0。',
    ],
    code: `哈夫曼树(符号及其正权值):
    heap = 以权值为键的最小堆
    for 每个符号 s:
        heap.push(叶子(s, weight[s]))
    if heap.empty():
        return 空树
    while heap.size() > 1:
        a = heap.popMin()
        b = heap.popMin()
        parent = 新结点(weight = a.weight + b.weight)
        parent.left = a
        parent.right = b
        heap.push(parent)
    return heap.popMin()`,
    language: '伪代码',
    recallRanges: [[8, 13]],
  },
  {
    id: 'ds-quicksort',
    subject: 'ds',
    chapter: '排序',
    title: '快速排序的划分与复杂度',
    shortTitle: '快速排序与划分',
    summary: '快速排序以枢轴划分序列，再递归处理左右区间，是典型的分治算法。',
    content: [
      '一次划分将元素按与枢轴的大小关系分到两侧，随后递归排序两侧；每轮划分扫描当前区间，耗时 O(n)。',
      '划分较均衡时递推式 T(n)=2T(n/2)+O(n)，平均时间为 O(n log n)；连续产生极不均衡划分时退化为 O(n²)。',
      '快速排序通常不稳定；递归辅助空间平均为 O(log n)、最坏为 O(n)，随机选枢轴可降低固定输入造成退化的概率，大量重复值可采用三路划分。',
    ],
    pitfalls: [
      '原地划分不等于总辅助空间 O(1)，递归调用栈仍占空间。',
      '必须保证重复元素下指针仍前进且递归区间缩小；不同划分方案的返回值含义不同，不可混用边界。',
    ],
    code: `#include <algorithm>
#include <vector>

void quickSort(std::vector<int>& a, int left, int right) {
    if (left >= right) return;
    int pivot = a[left + (right - left) / 2];
    int i = left, j = right;
    while (i <= j) {
        while (a[i] < pivot) ++i;
        while (a[j] > pivot) --j;
        if (i <= j) {
            std::swap(a[i], a[j]);
            ++i;
            --j;
        }
    }
    if (left < j) quickSort(a, left, j);
    if (i < right) quickSort(a, i, right);
}`,
    language: 'C++',
    recallRanges: [[5, 7], [9, 14], [17, 18]],
  },
  {
    id: 'os-scheduling',
    subject: 'os',
    chapter: '进程与线程',
    title: '进程调度算法与评价指标',
    shortTitle: '进程调度与指标',
    summary: '调度器从就绪进程中分配处理机，不同策略在响应、公平和周转时间之间取舍。',
    content: [
      '周转时间=完成时刻−到达时刻，带权周转时间=周转时间/服务时间，响应时间=首次获得 CPU 的时刻−到达时刻；等待时间指在就绪队列中的累计时间。',
      'FCFS 非抢占且可能出现短作业等待长作业的护航效应；SJF 选预计服务时间最短者，SRTF 是其抢占式形式；优先级调度可配合老化缓解饥饿。',
      '时间片轮转 RR 在时间片耗尽且进程未完成时将其放回就绪队尾；时间片太大趋近 FCFS，太小则上下文切换开销增大，通常有利于交互响应。',
    ],
    pitfalls: [
      '非抢占算法不会因为更短或更高优先级的新进程到达就立即切换；题目必须先明确是否抢占。',
      '只有在没有 I/O 阻塞等额外时间时，等待时间才可直接用周转时间减 CPU 服务时间计算。',
    ],
    code: `时间片轮转(进程按到达时间排序, q > 0):
    t = 0
    ready = 空队列
    while 还有未完成进程:
        将到达时间 <= t 的未入队进程加入 ready
        if ready.empty():
            t = 下一个进程的到达时间
            continue
        p = ready.popFront()
        if p 尚未运行过:
            p.首次运行时刻 = t
        dt = min(q, p.剩余CPU时间)
        运行 p 共 dt 时间
        t = t + dt
        p.剩余CPU时间 -= dt
        将本时间段中新到达的进程加入 ready
        if p.剩余CPU时间 > 0:
            ready.pushBack(p)
        else:
            p.完成时刻 = t`,
    language: '伪代码',
    recallRanges: [[5, 8], [12, 18]],
  },
  {
    id: 'os-deadlock',
    subject: 'os',
    chapter: '死锁',
    title: '死锁避免与银行家算法',
    shortTitle: '死锁避免安全性',
    summary: '银行家算法在分配前检查是否仍存在安全序列，以避免系统进入可能死锁的状态。',
    content: [
      '死锁的必要条件为互斥、占有并等待、不可剥夺、循环等待；预防通过破坏条件限制资源请求，避免则根据未来最大需求动态检查安全性。',
      '银行家算法维护 Available、Max、Allocation、Need，且 Need=Max−Allocation；安全性检查令 Work=Available，反复选 Needᵢ≤Work 的未完成进程，并令 Work+=Allocationᵢ。',
      '进程请求 Requestᵢ 时先检查 Requestᵢ≤Needᵢ 和 Requestᵢ≤Available，再试分配并运行安全性检查；安全则提交，不安全则回滚并等待。',
    ],
    pitfalls: [
      '不安全状态不等于已经死锁，只表示无法保证所有进程按最大需求完成；安全状态一定没有死锁。',
      '向量比较必须逐分量满足；模拟完成时 Work 增加已分配资源 Allocation，而不是直接增加 Max 或 Need。',
    ],
    code: `安全性检查(Available, Allocation, Need):
    Work = Available 的副本
    Finish[0..n-1] = false
    sequence = 空列表
    repeat:
        找到 i，使 !Finish[i] 且 Need[i] <= Work
        if 找不到这样的 i:
            break
        Work = Work + Allocation[i]
        Finish[i] = true
        sequence.append(i)
    if 所有 Finish[i] 都为 true:
        return (安全, sequence)
    return (不安全, 空列表)`,
    language: '伪代码',
    recallRanges: [[6, 11], [12, 14]],
  },
  {
    id: 'os-paging',
    subject: 'os',
    chapter: '内存管理',
    title: '虚拟页式存储与 TLB 地址转换',
    shortTitle: '虚拟分页与快表',
    summary: '页表将虚拟页映射到物理页框，TLB 缓存近期映射以减少地址转换的访存开销。',
    content: [
      '页面大小为 2^b 字节且按字节编址时，虚拟地址低 b 位为页内偏移，其余为虚拟页号；物理地址=页框号×页面大小+页内偏移，映射不改变偏移。',
      '在单级页表、无缺页、无数据 Cache、TLB 与主存串行访问的条件下，命中需 tT+tM，未命中需 tT+2tM，命中率 h 时 EAT=tT+(2−h)tM；L 级页表全部在主存时相应为 tT+[1+L(1−h)]tM。',
      'TLB 未命中后仍可在页表中找到驻留页；若页不在内存，则触发缺页异常，由系统调页、必要时置换并更新页表和 TLB，再重新执行原指令。',
    ],
    pitfalls: [
      'TLB 未命中不等于缺页；缺页服务时间不能直接套进仅考虑快表命中的公式，必须另按题目给定概率和计时口径计算。',
      '若 TLB 与页表查找并行、存在多级页表缓存或数据 Cache，访存时间公式会改变；页表存在位与页面修改位也不是同一含义。',
    ],
    code: `访问虚拟地址(va):
    vpn = va div PAGE_SIZE
    offset = va mod PAGE_SIZE
    entry = TLB.lookup(vpn)
    if entry 未命中:
        entry = 查页表(vpn)
        if entry 表示地址未映射:
            触发非法访问异常
        if !entry.present:
            触发缺页异常并调入页面
            return 重新执行本次访问
        TLB.insert(vpn, entry)
    if 本次访问违反 entry 的访问权限:
        触发保护异常
    pa = entry.frame * PAGE_SIZE + offset
    return 访问主存(pa)`,
    language: '伪代码',
    recallRanges: [[2, 4], [5, 12], [13, 16]],
  },
  {
    id: 'os-semaphore',
    subject: 'os',
    chapter: '进程同步与互斥',
    title: 'PV 信号量与生产者消费者',
    shortTitle: 'PV同步与互斥',
    summary: '信号量通过原子的 P、V 操作描述资源数量、互斥访问和进程间的先后关系。',
    content: [
      '在允许负值的阻塞型信号量定义中，P(S) 先令 S−−，若 S<0 则阻塞；V(S) 先令 S++，若 S≤0 则唤醒一个等待进程，两种操作均须原子执行。',
      '互斥信号量通常初值为 1，P 在临界区前、V 在临界区后；同步信号量可初值为 0，前驱完成后 V，后继执行前 P，从而保证执行顺序。',
      '容量 N 的有界缓冲区设 empty=N、full=0、mutex=1；生产者先申请空槽再互斥写入，消费者先申请产品再互斥取出，离开临界区后通知对方。',
    ],
    pitfalls: [
      '不能持有 mutex 再等待 empty 或 full，否则对方可能无法进入临界区来满足条件，形成死锁。',
      'P、V 操作的配对不一定发生在同一进程；mutex 表示互斥，empty 和 full 表示数量与同步，不能相互替代。',
    ],
    code: `semaphore mutex = 1, empty = N, full = 0

生产者:
    while true:
        item = 生产产品()
        P(empty)
        P(mutex)
        将 item 放入缓冲区
        V(mutex)
        V(full)

消费者:
    while true:
        P(full)
        P(mutex)
        item = 从缓冲区取出产品()
        V(mutex)
        V(empty)
        消费产品(item)`,
    language: '伪代码',
    recallRanges: [[6, 10], [14, 18]],
  },
  {
    id: 'os-replacement',
    subject: 'os',
    chapter: '内存管理',
    title: '页面置换算法与缺页次数',
    shortTitle: '页面置换与缺页',
    summary: '页面置换在页框不足时选择被淘汰页面，算法不同会产生不同的缺页行为。',
    content: [
      'OPT 淘汰未来最长时间不会使用的页面，给定引用串下缺页最少，但无法在线获知未来；FIFO 淘汰最早进入内存的页面，命中不会改变进入顺序。',
      'LRU 淘汰过去最长时间未使用的页面，命中时也要更新最近使用信息；Clock 用访问位和循环指针近似 LRU，遇访问位 1 清零继续，遇 0 选择淘汰。',
      '引用页面不在驻留集合即产生缺页，即使还有空页框也要计数；FIFO 可能出现增加页框反而增加缺页的 Belady 异常，而 OPT 与 LRU 具有栈性质，不出现该异常。',
    ],
    pitfalls: [
      '缺页次数不等于置换次数：初始空页框中的装入也算缺页，但没有淘汰其他页面。',
      'LRU 看最近一次访问时间而不是装入时间；脏页淘汰可能需要写回，不能把每次缺页都假定只需一次磁盘读。',
    ],
    code: `LRU(引用串, 页框数 capacity > 0):
    resident = 空映射，保存 页面 -> 最近访问时刻
    faults = 0
    for t, page in 引用串:
        if page 不在 resident:
            faults += 1
            if resident.size() == capacity:
                victim = resident 中最近访问时刻最小的页面
                resident.erase(victim)
        resident[page] = t
    return faults`,
    language: '伪代码',
    recallRanges: [[5, 10]],
  },
  {
    id: 'cn-tcp',
    subject: 'cn',
    chapter: '传输层',
    title: 'TCP 三次握手与四次挥手',
    shortTitle: 'TCP握手挥手',
    summary: 'TCP 用握手同步双方初始序号，并分别关闭两个方向的数据传输。',
    content: [
      '常规建连依次为 SYN(seq=x)、SYN+ACK(seq=y, ack=x+1)、ACK(seq=x+1, ack=y+1)；第三次握手确认对方初始序号，双方才完成双向连接确认。',
      '常规释放先由主动关闭方发 FIN，对方 ACK 后仍可继续发送数据，待其发送结束再发 FIN，主动方再 ACK；ACK 与 FIN 在条件允许时可合并，因此报文不一定恰有四个。',
      'SYN 和 FIN 各占一个序号，纯 ACK 不占序号；主动关闭方收到对方 FIN 并确认后通常进入 TIME_WAIT，等待 2MSL，以便重发最终 ACK 并让旧报文消失。',
    ],
    pitfalls: [
      'TCP 的确认号表示下一个期望收到的字节序号，不是已收到的最后一个字节序号；ACK 丢失也不必然造成应用数据重复交付。',
      'TIME_WAIT 通常属于主动关闭方而不固定属于客户端；重传是可靠性机制，不能把每次重传都等同于拥塞控制中的同一种窗口调整。',
    ],
    code: `常规建连:
    客户端 -> 服务端: SYN, seq=x
    服务端 -> 客户端: SYN+ACK, seq=y, ack=x+1
    客户端 -> 服务端: ACK, seq=x+1, ack=y+1

客户端主动关闭（无未确认数据，服务端可继续发送）:
    客户端 -> 服务端: FIN, seq=u
    服务端 -> 客户端: ACK, ack=u+1
    服务端发送完剩余数据后 -> 客户端: FIN, seq=v
    客户端 -> 服务端: ACK, ack=v+1
    客户端进入 TIME_WAIT，正常等待 2MSL
    服务端收到最终 ACK 后关闭`,
    language: '伪代码',
    recallRanges: [[2, 4], [7, 12]],
  },
  {
    id: 'cn-congestion',
    subject: 'cn',
    chapter: '传输层',
    title: 'TCP 拥塞控制与丢包恢复',
    shortTitle: 'TCP拥塞控制',
    summary: 'TCP 根据确认和丢包反馈调整拥塞窗口，区分快速重传与超时后的恢复策略。',
    content: [
      '拥塞窗口 cwnd 约束向网络注入的数据，接收窗口 rwnd 反映接收方容量；实际允许的未确认数据量受 min(cwnd,rwnd) 限制，流量控制和拥塞控制解决不同问题。',
      '教材经典模型中，cwnd<ssthresh 时慢开始，正常逐段确认时每 RTT 约翻倍；达到门限后拥塞避免，每 RTT 约增加 1 MSS，实际增长受 ACK 行为影响。',
      '经典 TCP Reno 收到 3 个重复 ACK 时快速重传并进入快速恢复，将 ssthresh 设为约一半在途数据量；重传超时则退回慢开始。快重传负责及时补发，快恢复负责调整拥塞窗口。',
    ],
    pitfalls: [
      '三个重复 ACK 是同一确认号的三次重复，不是累计只收到三个 ACK；乱序也可能产生重复 ACK，丢包并非必然由拥塞造成。',
      '不能把 Reno 快恢复写成超时后的 cwnd=1 MSS；具体初始窗口、门限取整和恢复细节需按题目模型，Tahoe、Reno 与现代实现并不完全相同。',
    ],
    code: `经典 Reno 示意，窗口单位均为字节:
    普通新 ACK（不在快恢复中）:
        if cwnd < ssthresh:
            cwnd += MSS
        else:
            cwnd += MSS * MSS / cwnd

    第 3 个重复 ACK:
        ssthresh = max(FlightSize / 2, 2 * MSS)
        快速重传缺失报文段
        cwnd = ssthresh + 3 * MSS
        进入快恢复

    快恢复中的额外重复 ACK:
        cwnd += MSS

    快恢复收到确认恢复数据的新 ACK:
        cwnd = ssthresh
        退出快恢复，进入拥塞避免

    重传超时:
        ssthresh = max(FlightSize / 2, 2 * MSS)
        cwnd = MSS
        退出快恢复并重新慢开始
        重传最早未确认报文段`,
    language: '伪代码',
    recallRanges: [[3, 6], [9, 12], [15, 15], [18, 19], [22, 25]],
  },
  {
    id: 'cn-ip',
    subject: 'cn',
    chapter: '网络层',
    title: 'IPv4 子网划分与最长前缀路由',
    shortTitle: 'IP路由与子网',
    summary: '子网掩码划分网络前缀与主机部分，路由器按最长匹配前缀选择下一跳。',
    content: [
      'IPv4 地址为 32 位，CIDR 的 /p 表示前 p 位为网络前缀；网络地址=IP 按位与掩码，地址块有 2^(32−p) 个地址，普通子网可分配主机数通常为该数减 2。',
      '例如 192.168.1.0/24 划分为四个 /26 子网，起始地址分别为 .0、.64、.128、.192；每块 64 个地址，首个子网的普通主机范围为 .1～.62，广播地址为 .63。',
      '路由转发时对目的地址逐项匹配网络前缀，选择前缀最长的一项；/0 为默认路由，仅在没有更具体匹配时使用，路由聚合要求连续且边界对齐的地址块。',
    ],
    pitfalls: [
      '主机数减 2 适用于普通 IPv4 子网；点到点链路 /31 与主机路由 /32 是特殊情况，不可机械减 2。',
      '最长前缀不是比较下一跳地址大小，也不是选择最先出现的匹配项；分组的目的 IP 通常不会在逐跳转发中变成下一跳 IP。',
    ],
    code: `最长前缀匹配(destination, routes):
    best = 无路由
    bestLength = -1
    for route in routes:
        p = route.prefixLength  // 0 <= p <= 32
        mask = p == 0 ? 0 : 32位全1左移(32 - p)
        if (destination AND mask) == (route.network AND mask):
            if p > bestLength:
                best = route
                bestLength = p
    if best 为无路由:
        return 不可达
    return best.nextHop`,
    language: '伪代码',
    recallRanges: [[5, 10], [11, 13]],
  },
  {
    id: 'cn-dns',
    subject: 'cn',
    chapter: '应用层',
    title: 'DNS 层次解析与缓存',
    shortTitle: 'DNS解析缓存',
    summary: 'DNS 通过分布式层次命名和缓存，将域名解析为地址等资源记录。',
    content: [
      'DNS 命名层次由根、顶级域和下级域组成；常见记录有 A（IPv4）、AAAA（IPv6）、CNAME（别名）、NS（域的名称服务器）与 MX（邮件交换服务器）。',
      '常见解析流程是主机向本地递归解析器请求，解析器在无缓存时依次向根、顶级域和权威服务器迭代查询；根和顶级域通常返回转介信息，而非直接给出最终主机地址。',
      '缓存记录按 TTL 到期，能减少查询时延和服务器负载；普通查询常使用 UDP 53，截断响应可改用 TCP 53 重试，传统完整区域传送 AXFR 使用 TCP。',
    ],
    pitfalls: [
      '递归要求被询问者继续求解并返回结果，迭代允许返回下一步查询对象；不能把主机到本地解析器与解析器到各级服务器一概写成同一种查询。',
      'DNS 不只使用 UDP，TTL 也不是永久有效期；命中有效缓存时不一定再访问根或权威服务器。',
    ],
  },
  {
    id: 'cn-gbn',
    subject: 'cn',
    chapter: '数据链路层与可靠传输',
    title: 'Go-Back-N 滑动窗口协议',
    shortTitle: 'GBN回退重传',
    summary: 'GBN 允许连续发送多帧，但接收方只按序接收，超时后回退重传未确认帧。',
    content: [
      '序号字段为 m 位时共有 2^m 个循环序号；GBN 接收窗口为 1，发送窗口须满足 1≤Wₛ≤2^m−1，以避免新旧帧序号混淆。',
      '接收方只接收当前期望的帧，丢弃失序帧并反馈已按序收到的最高序号；ACK(k) 累计确认到 k，而发送方据此把窗口基序号移到 k+1。',
      '发送方通常只为最早未确认帧设置一个定时器，超时重传所有已发送但未确认的帧；无差错时连续发送提高利用率，差错时可能重传已经到达但被接收方丢弃的后续帧。',
    ],
    pitfalls: [
      'GBN 不是选择重传 SR：GBN 接收窗口为 1 且不缓存失序帧；SR 常取两端窗口不超过序号空间的一半，不能混用窗口上界。',
      '循环序号不能直接用普通大小比较判断新旧 ACK；累计 ACK(k) 的这里的含义也不同于 TCP 的下一个期望字节确认号。',
    ],
    code: `发送端使用展开后的逻辑序号，线上序号取模 M=2^m:
    base = 0; next = 0; 1 <= W <= M - 1
    有新帧且 next < base + W:
        发送 frame[next]，序号为 next mod M
        if base == next: 启动定时器
        next += 1

    收到 ACK:
        将循环确认号映射到当前未确认区间的逻辑序号 k
        if 映射有效且 base <= k < next:
            base = k + 1
            if base == next: 停止定时器
            else: 重启定时器

    超时:
        for i 从 base 到 next - 1:
            重传 frame[i]，序号为 i mod M
        重启定时器

接收端 expected = 0:
    收到无差错帧 f:
        if f.seq == expected mod M:
            交付 f
            expected += 1
        else:
            丢弃 f
        发送 ACK((expected - 1) mod M)`,
    language: '伪代码',
    recallRanges: [[4, 6], [9, 13], [16, 18], [22, 27]],
  },
  {
    id: 'co-cache',
    subject: 'co',
    chapter: '存储系统',
    title: 'Cache 映射方式与地址标记',
    shortTitle: 'Cache映射标记',
    summary: 'Cache 映射规定主存块可放置的位置，标记用于区分映射到同一组的不同主存块。',
    content: [
      '直接映射每个主存块只对应一条 Cache 行，全相联可放入任意行，A 路组相联可放入指定组的任意一行；相联度增加通常减少冲突，但比较和替换硬件更复杂。',
      '按字节编址、地址宽 m 位、Cache 数据容量 C 字节、块大小 B 字节、A 路组相联时，组数 S=C/(B×A)；B、S 为 2 的幂时，块内偏移 b=log₂B 位，组索引 s=log₂S 位，标记 t=m−s−b 位。',
      '直接映射取 A=1，全相联取 S=1、索引为 0 位；访问需检查有效位和标记，写回策略还需修改位，组相联或全相联在组满时需按替换策略选择行。',
    ],
    pitfalls: [
      'C 通常指数据区容量，不含标记、有效位、修改位和替换信息；计算总存储位数时必须按题意另计这些开销。',
      '组索引取决于组数而不是总行数；块内偏移取决于编址单位，按字编址题不能直接照搬字节偏移位数。',
    ],
    code: `分解字节地址(address, C, B, A):
    S = C / (B * A)
    block = address div B
    offset = address mod B
    setIndex = block mod S
    tag = block div S
    return (tag, setIndex, offset)

Cache 查找:
    (tag, setIndex, offset) = 分解字节地址(address, C, B, A)
    for line in Cache[setIndex] 的 A 条行:
        if line.valid 且 line.tag == tag:
            return 命中 line.data[offset]
    return 未命中，需装入对应主存块`,
    language: '伪代码',
    recallRanges: [[2, 7], [12, 14]],
  },
  {
    id: 'co-pipeline',
    subject: 'co',
    chapter: '中央处理器',
    title: '指令流水线冲突与性能',
    shortTitle: '流水线三类冲突',
    summary: '流水线让不同指令的不同阶段重叠执行，冲突则通过停顿、转发和预测处理。',
    content: [
      '理想 k 段流水线各段耗时均为 T、无冲突时，完成 n 条指令耗时 (k+n−1)T，吞吐率为 n/[(k+n−1)T]；相对每条串行耗时 kT 的加速比为 nk/(k+n−1)。',
      '结构冲突源于同周期争用硬件资源，数据冲突源于指令间的数据依赖，控制冲突源于分支等改变取指地址；解决手段分别包括资源分离、转发或停顿、分支预测与冲刷。',
      'RAW（写后读）指后继指令需要读取前序指令尚未写回的结果；WAR（读后写）与 WAW（写后写）在乱序执行中需要关注，经典顺序五段流水线通常不发生后两者；转发不能消除所有 RAW 停顿，例如常见五段模型的紧邻 load-use。',
    ],
    pitfalls: [
      '流水线主要提高吞吐率，不保证缩短单条指令延迟；各段不等长时周期取最慢段并考虑流水寄存器开销。',
      '不能无条件把数据相关都算成固定停顿周期；是否有转发、寄存器读写时序、分支判定阶段等均影响冲突代价。',
    ],
  },
  {
    id: 'co-complement',
    subject: 'co',
    chapter: '数据的表示与运算',
    title: '补码乘除与溢出判定',
    shortTitle: '补码乘除与溢出',
    summary: '补码统一有符号整数的加减运算，但乘除仍需正确处理符号扩展和结果位宽。',
    content: [
      'n 位补码范围为 −2^(n−1)～2^(n−1)−1；加法同号相加而结果变号时溢出，减法两操作数异号且结果符号不同于被减数时溢出；用补码加法器实现加减时，符号位的进位输入与进位输出异或可判断溢出。',
      'Booth 乘法检查乘数最低位 Q₀ 与附加位 Q₋₁：01 时累加被乘数、10 时减去被乘数、00 或 11 时不加减，然后整体算术右移；完整乘积用 2n 位保存，处理最小负数时中间运算需适当扩展位宽。',
      '补码除法可采用恢复余数或不恢复余数等方法；常见有符号整数除法向零截断，满足被除数=商×除数+余数、|余数|<|除数|，非零余数与被除数同号；除数为 0 或 n 位最小负数除以 −1 需报告异常或溢出。',
    ],
    pitfalls: [
      '最高位产生进位不等于有符号溢出；取负最小负数也不能在原 n 位中得到可表示的正值。',
      '补码扩展位宽须复制符号位，算术右移须补符号位；将 2n 位乘积截成 n 位前，要检查高位是否全为保留结果的符号扩展。',
    ],
  },
  {
    id: 'co-interrupt',
    subject: 'co',
    chapter: '输入输出系统',
    title: '中断响应、现场保存与返回',
    shortTitle: '中断响应与返回',
    summary: '中断使 CPU 暂停当前程序处理外部事件，再通过保存的现场恢复原执行流。',
    content: [
      '外部中断来自 I/O、定时器等异步事件；CPU 通常在一条指令完成后检查可响应的中断，是否响应可屏蔽中断还取决于中断允许状态与屏蔽设置。',
      '响应阶段通常由硬件保存返回地址和必要状态、暂时禁止相关中断，并按中断向量转入服务程序；服务程序再保存所需通用寄存器、识别和处理事件，结束前恢复现场。',
      '允许嵌套时，应先保存必要现场并设置屏蔽规则，再开放可响应的更高优先级中断；中断返回指令恢复 PC 与处理器状态，继续被中断程序。',
    ],
    pitfalls: [
      '中断响应优先级与由屏蔽规则形成的处理优先级不是同一概念；允许嵌套不意味着所有中断均可无条件打断当前服务。',
      '外部中断与指令执行中的同步异常不同，不能都说成只在指令末尾产生；普通子程序返回也不能替代需恢复状态的中断返回。',
    ],
  },
  {
    id: 'co-addressing',
    subject: 'co',
    chapter: '指令系统',
    title: '指令寻址与有效地址计算',
    shortTitle: '指令寻址有效址',
    summary: '寻址方式解释指令中的地址字段，决定操作数所在位置及有效地址的计算方法。',
    content: [
      '立即寻址的地址字段就是操作数，寄存器寻址的操作数在指定寄存器；直接寻址 EA=A，存储器间接寻址 EA=M[A]，寄存器间接寻址 EA=R。',
      '基址寻址通常为 EA=基址寄存器+位移，便于程序重定位；变址寻址通常为 EA=地址字段+变址寄存器，便于数组访问，具体是否有比例因子由指令集规定。',
      '相对寻址为 EA=该指令规定的 PC 基准+符号扩展后的位移，408 题常采用下一条指令地址为基准；不计取指、Cache 和地址转换时，直接取存储器操作数通常访存一次，单重存储器间接取操作数通常访存两次。',
    ],
    pitfalls: [
      '有效地址 EA 不是操作数本身；立即寻址不需要根据立即数再去主存取操作数。',
      '相对位移要按题目位宽解释为有符号值，并确认 PC 基准和地址单位；访存次数必须明确是否包括取指和额外间接层次。',
    ],
  },
];
