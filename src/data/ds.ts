import type { KnowledgePoint } from './types';

export const dsKnowledge: KnowledgePoint[] = [
  {
    id: 'ds-complexity-foundations',
    subject: 'ds',
    chapter: '绪论',
    title: '递归、嵌套循环与摊还复杂度',
    summary: '时间看基本操作的总次数，辅助空间看同一时刻额外占用的峰值。',
    keyPoints: [
      '外层执行 n 次且内层每轮执行 n 次为 Θ(n²)；若第 i 轮内层执行 i 步，总步数为 1+2+…+n=n(n+1)/2，仍为 Θ(n²)。若每轮内层从 1 翻倍到 n，总时间为 Θ(n log n)。',
      '递归时间先写递推式：T(n)=T(n−1)+Θ(1) 为 Θ(n)，T(n)=2T(n/2)+Θ(n) 为 Θ(n log n)。',
      '逐支求解且每帧自身只占 Θ(1) 时，上述递归的调用栈分别为 Θ(n) 和 Θ(log n)；若还分配工作缓冲，要加上同时存活的缓冲占用。',
      '动态数组从容量 1 开始满时翻倍，追加 k 次的搬移量为 1+2+4+…=O(k)，总时间 Θ(k)，每次摊还 Θ(1)，但单次扩容最坏 Θ(k)。',
    ],
    pitfalls: [
      '有嵌套不等于把所有上界机械相乘；内层边界依赖外层时，先对每轮实际次数求和。',
      '递归总调用数不等于同时活跃的栈帧数；摊还界也不是基于输入概率的平均界。',
    ],
    difficulty: '基础',
    frequency: 5,
    tags: ['时间复杂度', '辅助空间', '递归', '摊还分析'],
  },
  {
    id: 'ds-sequential-vs-singly-linked-list',
    subject: 'ds',
    chapter: '线性表',
    title: '顺序表与单链表的基本操作对比',
    summary: '顺序表连续存储，支持随机访问；单链表靠后继链接，定位后可局部修改。',
    keyPoints: [
      '有效下标 i 的随机访问在顺序表为 Θ(1)，单链表需从表头沿链走，最坏 Θ(n)；无序表按值查找均最坏 Θ(n)。',
      '顺序表长度为 n 且容量足够时，在位置 i 插入需后移 n−i 个元素；删除位置 i 需前移 n−i−1 个元素。表尾操作无需移位，扩容则需另算搬移。',
      '已知前驱时，单链表插入或摘除其后继只改常数个链接；按下标插删还要计入找前驱的时间，通常最坏 Θ(n)。',
      '单链表可加头结点统一表头操作；维护尾指针后可 Θ(1) 尾插，但一般仍须扫描才能找到尾结点的前驱。',
    ],
    pitfalls: [
      '仅持有待删结点并不等于持有前驱；把后继值复制过来的技巧不能删除尾结点，也不能保留被删结点之外的对象身份。',
      '比较操作复杂度前先查题设是否给出下标、结点或前驱，以及顺序表是否需要扩容。',
    ],
    difficulty: '基础',
    frequency: 5,
    tags: ['顺序表', '单链表', '插入与删除'],
  },
  {
    id: 'ds-doubly-and-circular-lists',
    subject: 'ds',
    chapter: '线性表',
    title: '双链表和循环链表的连接与边界',
    summary: '双链表能直接找前驱，循环链表让表尾回到入口；两种性质可以同时存在。',
    keyPoints: [
      '双链表在相邻结点 p、q 之间插入 x：令 x.prev=p、x.next=q，再令 p.next=x、q.prev=x；双向链接必须一致。',
      '已知双链表待删结点 x 时，若其左右邻居均存在，将两邻居互连即可 Θ(1) 摘链；无哨兵时还要处理空邻居以及头、尾指针。',
      '带头结点 head 的循环单链表令尾结点的 next 指回 head；空表时 head.next=head，遍历从 head.next 出发并在再次遇到 head 时停止。',
      '带单个哨兵的循环双链表用 head.next 和 head.prev 分别访问首、尾结点；空表时两者均指向 head。',
    ],
    pitfalls: [
      '改链前保存仍需使用的邻居，摘链后才释放结点；维护了独立尾指针时，删除尾结点也要更新它。',
      '循环链表不能靠空指针判断一圈结束；无头结点时应另判空表，并在回到首结点时停止。',
    ],
    difficulty: '基础',
    frequency: 4,
    tags: ['双链表', '循环链表', '哨兵结点'],
  },
  {
    id: 'ds-static-linked-list',
    subject: 'ds',
    chapter: '线性表',
    title: '静态链表的游标与备用链',
    summary: '静态链表用数组下标代替指针，用备用链回收和分配固定容量的结点。',
    keyPoints: [
      '本例用 0 号槽作数据链的头结点、−1 表示链尾，1 到 Capacity 号槽起初全部在备用链上。逻辑顺序由 next 决定，与物理下标顺序无关。',
      '插入先从备用链表头取槽，再令新槽接上前驱的旧后继；备用链为空时插入失败。',
      '删除先绕开目标槽，再把该槽压回备用链表头。已知合法前驱时两操作均为 Θ(1)，按位找前驱仍最坏 Θ(n)。',
    ],
    pitfalls: [
      '数据链和备用链不能共享同一个数据槽；归还前必须保留或接好数据链的剩余部分。',
      '代码的前驱必须是 0 或当前数据链中的槽。已删除槽的旧下标可能被复用，不能继续当作原结点。',
    ],
    difficulty: '进阶',
    frequency: 3,
    tags: ['静态链表', '游标', '备用链'],
    code: {
      language: 'C++',
      content: `#include <array>

template<int Capacity>
class StaticList {
    static_assert(Capacity > 0);
    struct Node { int value = 0; int next = -1; };
    std::array<Node, Capacity + 1U> nodes_{};
    int freeHead_ = 1;

public:
    StaticList() {
        for (int i = 1; i < Capacity; ++i) nodes_[i].next = i + 1;
    }

    // p is 0 (the sentinel) or an active node index.
    int nextIndex(int p) const { return nodes_[p].next; }

    int insertAfter(int p, int value) {
        if (freeHead_ == -1) return -1;
        const int i = freeHead_;
        freeHead_ = nodes_[i].next;
        nodes_[i] = {value, nodes_[p].next};
        nodes_[p].next = i;
        return i;
    }

    bool eraseAfter(int p, int& value) {
        const int i = nodes_[p].next;
        if (i == -1) return false;
        value = nodes_[i].value;
        nodes_[p].next = nodes_[i].next;
        nodes_[i].next = freeHead_;
        freeHead_ = i;
        return true;
    }
};`,
      recallRanges: [[19, 23], [28, 33]],
    },
  },
  {
    id: 'ds-stack-brackets-expressions-catalan',
    subject: 'ds',
    chapter: '栈、队列和数组',
    title: '括号匹配、表达式处理与卡特兰数',
    summary: '栈的后进先出顺序既能检查嵌套，也能暂存运算符和操作数。',
    keyPoints: [
      '括号匹配时左括号入栈，右括号要求栈非空且栈顶种类匹配，再弹栈；扫描完必须为空。代码忽略非括号字符，时间和最坏辅助空间均为 O(n)。',
      '中缀转后缀：操作数直接输出，左括号入栈，右括号弹出到最近的左括号并丢弃这对括号；读完后弹出剩余运算符。',
      '读入运算符时，弹出优先级更高的栈顶；若优先级相同，仅当当前运算符左结合时弹出。算术例中乘除高于加减且均左结合，若用 ^ 表示乘方，则它优先级更高且右结合。',
      '后缀求值从左到右扫描，遇到二元运算符先弹出右操作数、再弹出左操作数，结果压回栈。',
      '固定次序压入 n 个互异元素，合法出栈序列数与 n 对同类括号的合法排列数都为 Cₙ=binom(2n,n)/(n+1)，C₀=1；任意前缀中弹栈次数不得超过压栈次数。',
    ],
    pitfalls: [
      '左右括号数量相同不能保证匹配，如 ([)]；检查的是最近的尚未配对左括号。',
      '右结合的同级运算符不能照搬左结合的弹栈规则；多位数和一元负号要先按记号而不是单个字符处理。',
    ],
    difficulty: '进阶',
    frequency: 5,
    tags: ['栈', '括号匹配', '后缀表达式', '卡特兰数'],
    code: {
      language: 'C++',
      content: `#include <string_view>
#include <vector>

bool bracketsMatch(std::string_view text) {
    std::vector<char> openings;
    for (char c : text) {
        if (c == '(' || c == '[' || c == '{') {
            openings.push_back(c);
            continue;
        }
        if (c != ')' && c != ']' && c != '}') continue;
        if (openings.empty()) return false;
        const char want = c == ')' ? '(' : (c == ']' ? '[' : '{');
        if (openings.back() != want) return false;
        openings.pop_back();
    }
    return openings.empty();
}`,
      recallRanges: [[7, 9], [12, 15], [17, 17]],
    },
  },
  {
    id: 'ds-circular-queue-state',
    subject: 'ds',
    chapter: '栈、队列和数组',
    title: '循环队列的三种判空判满方法',
    summary: 'front 指向下一次读的位置，rear 指向下一次写的位置，二者均按模 N 循环前进。',
    keyPoints: [
      '牺牲一格：front==rear 判空，(rear+1)%N==front 判满；数组长 N，实际可存 N−1 个元素。',
      '计数法：count 初始为 0，入队成功加一、出队成功减一；count==0 判空，count==N 判满，可存 N 个。',
      '标志法：初始 tag=false，成功入队置 true，成功出队置 false；只有 front==rear 时需看 tag，false 为空、true 为满，可存 N 个。',
      '先检查状态；入队先写 rear 再移动 rear，出队先读 front 再移动 front，两种操作均为 Θ(1)。代码的三种模式共享读写逻辑。',
    ],
    pitfalls: [
      '先约定 rear 是下一次写入位置还是队尾元素位置，不同定义不能混用同一套公式。',
      '满时入队和空时出队都不能改变下标、计数或标志；标志记录最近一次成功的操作。',
    ],
    difficulty: '进阶',
    frequency: 5,
    tags: ['循环队列', '判空与判满', '取模'],
    code: {
      language: 'C++',
      content: `#include <array>
#include <cstddef>

enum class QueueMode { SpareSlot, Count, Tag };

template<std::size_t N, QueueMode Mode = QueueMode::SpareSlot>
class CircularQueue {
    static_assert(N > 0 && (Mode != QueueMode::SpareSlot || N > 1));
    std::array<int, N> items_{};
    std::size_t front_ = 0, rear_ = 0, count_ = 0;
    bool lastWasPush_ = false;

    static std::size_t advance(std::size_t i) { return (i + 1) % N; }

public:
    bool empty() const {
        if constexpr (Mode == QueueMode::Count) return count_ == 0;
        else if constexpr (Mode == QueueMode::Tag) return front_ == rear_ && !lastWasPush_;
        else return front_ == rear_;
    }

    bool full() const {
        if constexpr (Mode == QueueMode::Count) return count_ == N;
        else if constexpr (Mode == QueueMode::Tag) return front_ == rear_ && lastWasPush_;
        else return advance(rear_) == front_;
    }

    bool push(int value) {
        if (full()) return false;
        items_[rear_] = value;
        rear_ = advance(rear_);
        if constexpr (Mode == QueueMode::Count) ++count_;
        if constexpr (Mode == QueueMode::Tag) lastWasPush_ = true;
        return true;
    }

    bool pop(int& value) {
        if (empty()) return false;
        value = items_[front_];
        front_ = advance(front_);
        if constexpr (Mode == QueueMode::Count) --count_;
        if constexpr (Mode == QueueMode::Tag) lastWasPush_ = false;
        return true;
    }
};`,
      recallRanges: [[17, 19], [23, 25], [29, 33], [38, 42]],
    },
  },
  {
    id: 'ds-matrix-compressed-indexing',
    subject: 'ds',
    chapter: '栈、队列和数组',
    title: '对称、三角及三对角矩阵的压缩下标',
    summary: '约定 n≥1，原矩阵的行 i、列 j 及压缩数组下标 k 均从 0 开始，按行存储。',
    keyPoints: [
      '对称矩阵只存下三角（含主对角线）：令 r=max(i,j)、c=min(i,j)，k=r(r+1)/2+c，共 n(n+1)/2 项。',
      '下三角矩阵在 i≥j 时用 k=i(i+1)/2+j；上三角矩阵在 i≤j 时用 k=i·n−i(i−1)/2+(j−i)，其中前两项给出前 i 行的项数。',
      '三角区外若全为同一常量，可不存并直接返回该常量；若额外存一份，放在 k=n(n+1)/2。',
      '三对角矩阵只存满足 |i−j|≤1 的位置，k=2i+j，共 3n−2 项；带外按定义为 0，不访问压缩数组。',
    ],
    pitfalls: [
      '下标 k 是元素位置，不是字节偏移；求地址时用基址加 k 乘元素宽度。行列从 1 开始或改成按列存时必须重新推导。',
      '对称矩阵可把上三角映射到下三角；普通三角矩阵不能交换行列去读另一半。三对角公式也只能用于带内。',
    ],
    difficulty: '进阶',
    frequency: 4,
    tags: ['压缩存储', '对称矩阵', '三角矩阵', '三对角矩阵'],
  },
  {
    id: 'ds-sparse-triplet-fast-transpose',
    subject: 'ds',
    chapter: '栈、队列和数组',
    title: '稀疏三元组与快速转置',
    summary: '三元组只存非零项；快速转置用原列计数和前缀和直接确定每项在转置表中的位置。',
    keyPoints: [
      '记录行数、列数和 t 个三元组 (row,col,value)，本例用 0 下标，输入按行优先排列，且坐标合法、不重复。',
      '转置交换行列数，并将 (r,c,v) 变成 (c,r,v)。先统计每个原列 c 的非零项数 count[c]，再用前缀和求新第 c 行的起始下标。',
      '顺序扫描原表，把每项放入新第 c 行的下一个位置并推进游标；同一原列内保持原行号顺序，因此输出仍为行优先。',
      '原矩阵有 C 列时，时间为 O(C+t)，除输出三元组外辅助空间为 O(C)。',
    ],
    pitfalls: [
      '仅交换每个三元组的行列并不能维持行优先顺序；快速转置的计数对象是原矩阵的列，不是原行。',
      '第 0 列的起始下标为 0，后续列累加的是前一列的项数；没有列时不要访问第 0 个计数或游标。',
    ],
    difficulty: '进阶',
    frequency: 4,
    tags: ['稀疏矩阵', '三元组', '快速转置', '前缀和'],
    code: {
      language: 'C++',
      content: `#include <cstddef>
#include <vector>

struct SparseTerm {
    std::size_t row, col;
    int value;
};

struct SparseMatrix {
    std::size_t rows, cols;
    std::vector<SparseTerm> terms;
};

SparseMatrix fastTranspose(const SparseMatrix& a) {
    SparseMatrix b{a.cols, a.rows, std::vector<SparseTerm>(a.terms.size())};
    std::vector<std::size_t> count(a.cols, 0), next(a.cols, 0);
    for (const auto& term : a.terms) ++count[term.col];
    for (std::size_t c = 1; c < a.cols; ++c) {
        next[c] = next[c - 1] + count[c - 1];
    }
    for (const auto& term : a.terms) {
        b.terms[next[term.col]++] = {term.col, term.row, term.value};
    }
    return b;
}`,
      recallRanges: [[17, 17], [18, 20], [21, 23]],
    },
  },
  {
    id: 'ds-string-brute-force-match',
    subject: 'ds',
    chapter: '串',
    title: 'BF 暴力串匹配与失配回退',
    summary: '从小到大枚举主串中的候选起点，每次从模式串首字符重新比较。',
    keyPoints: [
      '主串长 n、模式长 m，且 0<m≤n 时，依次检查 0 到 n−m（含）的起点 start；从 j=0 比较 text[start+j] 与 pattern[j]。',
      '比较到 j==m 即返回首次匹配的 0 下标；中途失配则将候选起点加一并重置 j，不能跳过可能重叠的匹配位置。',
      '最坏时间 Θ((n−m+1)m)，辅助空间 Θ(1)。本例空模式返回 0，无匹配（含 m>n）返回 std::string_view::npos。',
    ],
    pitfalls: [
      '不能从失配的主串字符直接开始下一趟；例如 aaaaab 匹配 aaab 时，候选起点 0、1 都失败，2 成功。',
      '长度用无符号类型时先排除 m>n 再计算 n−m；不要漏掉最后一个合法起点。',
    ],
    difficulty: '基础',
    frequency: 4,
    tags: ['串', 'BF', '模式匹配'],
    code: {
      language: 'C++',
      content: `#include <cstddef>
#include <string_view>

std::size_t bfFind(std::string_view text, std::string_view pattern) {
    const std::size_t n = text.size(), m = pattern.size();
    if (m == 0) return 0;
    if (m > n) return std::string_view::npos;
    for (std::size_t start = 0; start <= n - m; ++start) {
        std::size_t j = 0;
        while (j < m && text[start + j] == pattern[j]) ++j;
        if (j == m) return start;
    }
    return std::string_view::npos;
}`,
      recallRanges: [[6, 8], [9, 11]],
    },
  },
  {
    id: 'ds-kmp-next-nextval',
    subject: 'ds',
    chapter: '串',
    title: 'KMP 的 next、nextval 与匹配',
    summary: '失配时利用已匹配部分的前后缀关系回退模式下标，主串下标不回退。',
    keyPoints: [
      '全程用 0 下标，非空模式的 next[0]=−1。对 0<j<m，next[j] 是 P[0..j) 的最长相等真前缀和真后缀的长度，不含正在比的 P[j]；无非空者则为 0。',
      '手算 next[j]：从 k=next[j−1] 开始，若 k≥0 且 P[j−1]≠P[k]，反复令 k=next[k]；找到能延长的前后缀或到 −1 后，令 next[j]=k+1。',
      '手算 nextval：nextval[0]=−1；当 j>0 时令 k=next[j]，若 P[j]==P[k] 则 nextval[j]=nextval[k]，否则为 k。相等时已知同一个主串字符在 k 处仍会失配。',
      '匹配时失配就按选定表回退 j；到 j=−1 或字符相等时 i、j 同时加一。j 达到 m 时返回首次匹配下标 i−m；空模式返回 0，无匹配返回 std::string_view::npos。',
      '构表 O(m)，每次查找含预处理为 O(n+m) 时间、O(m) 辅助空间；代码默认用 nextval，也可传 false 使用 next。',
    ],
    principles: [
      '以 P=ababaca 为例，按 j=0..6 得 next=[−1,0,0,1,2,3,0]、nextval=[−1,0,−1,0,−1,3,−1]。j=5 时 ababa 的最长相等真前后缀是 aba，P[5]=c 与 P[3]=b 不同，保留 3；j=4 时 P[4]=P[2]=a，复用 nextval[2]=−1。',
    ],
    pitfalls: [
      '不要把含 P[j] 的前缀函数值直接当作 next[j]；nextval 是跳转目标，不一定是最长真前后缀长度。',
      '−1 是哨兵，不能访问 P[−1] 或表的负下标；代码使用有符号模式下标，要求模式长度能用 std::ptrdiff_t 表示。',
    ],
    difficulty: '较难',
    frequency: 5,
    tags: ['KMP', 'next', 'nextval', '模式匹配'],
    code: {
      language: 'C++',
      content: `#include <cstddef>
#include <string_view>
#include <vector>

using KmpIndex = std::ptrdiff_t;

std::vector<KmpIndex> buildKmpNext(std::string_view pattern) {
    const auto m = static_cast<KmpIndex>(pattern.size());
    std::vector<KmpIndex> next(pattern.size(), -1);
    for (KmpIndex j = 1; j < m; ++j) {
        KmpIndex k = next[j - 1];
        while (k >= 0 && pattern[j - 1] != pattern[k]) k = next[k];
        next[j] = k + 1;
    }
    return next;
}

std::vector<KmpIndex> buildKmpNextVal(std::string_view pattern) {
    const auto next = buildKmpNext(pattern);
    std::vector<KmpIndex> nextVal = next;
    for (std::size_t j = 1; j < pattern.size(); ++j) {
        const KmpIndex k = next[j];
        if (pattern[j] == pattern[k]) nextVal[j] = nextVal[k];
    }
    return nextVal;
}

std::size_t kmpFind(std::string_view text, std::string_view pattern,
                    bool useNextVal = true) {
    if (pattern.empty()) return 0;
    if (pattern.size() > text.size()) return std::string_view::npos;

    const auto restart = useNextVal ? buildKmpNextVal(pattern) : buildKmpNext(pattern);
    const auto m = static_cast<KmpIndex>(pattern.size());
    std::size_t i = 0;
    KmpIndex j = 0;
    while (i < text.size() && j < m) {
        if (j == -1 || text[i] == pattern[j]) {
            ++i;
            ++j;
        } else {
            j = restart[j];
        }
    }
    return j == m ? i - pattern.size() : std::string_view::npos;
}`,
      recallRanges: [[11, 13], [22, 23], [38, 43], [45, 45]],
    },
  },
  {
    id: 'ds-tree',
    subject: 'ds',
    chapter: '树与二叉树',
    title: '树与二叉树的性质与存储',
    shortTitle: '树的性质与存储',
    summary: '由结点的度推导边数和叶数，用完全二叉树的连续编号定位双亲、孩子和叶子。',
    keyPoints: [
      '非空树有 n 个结点就有 n−1 条边，且各结点的孩子数之和等于边数；含 n 个结点、k 棵树的森林有 n−k 条边。',
      '设非空二叉树中度为 0、1、2 的结点数为 n₀、n₁、n₂，则 n−1=n₁+2n₂；联立 n=n₀+n₁+n₂ 得 n₀=n₂+1。',
      '根在第 1 层时，第 i 层最多有 2^(i−1) 个结点，高度 h 最多有 2^h−1 个结点；含 n>0 个结点的完全二叉树高度为 ⌊log₂n⌋+1。',
      '完全二叉树按层从左到右从 1 编号：i>1 时双亲为 ⌊i/2⌋，左右孩子为 2i、2i+1（不超过 n 才存在），叶子的编号是 ⌊n/2⌋+1 至 n。',
      '数组从 0 编号时根为 0，非根双亲为 ⌊(i−1)/2⌋，左右孩子为 2i+1、2i+2（小于 n 才存在）；完全二叉树适合顺序存储，稀疏二叉树宜用带左右指针的二叉链表。',
    ],
    pitfalls: [
      '完全二叉树除最后一层外各层必须满，最后一层靠左连续；n₀=n₂+1 也适用于非完全的非空二叉树。',
      '二叉树中仅有一个孩子时仍需区分左、右；任意二叉树若按完全二叉树的位置存入数组，不能压掉空位后还沿用原索引公式。',
    ],
    difficulty: '基础',
    frequency: 5,
    tags: ['完全二叉树', '结点度', '顺序存储', '二叉链表'],
  },
  {
    id: 'ds-tree-traversal',
    subject: 'ds',
    chapter: '树与二叉树',
    title: '二叉树的四种遍历与序列重建',
    shortTitle: '二叉树遍历与重建',
    summary: '先序、中序、后序在递归过程的不同阶段访问根，层序则按队列逐层访问。',
    keyPoints: [
      '先序为根→左→右，中序为左→根→右，后序为左→右→根；层序从根入队，每次先入左孩子、再入右孩子。',
      '非递归先序用栈先压右再压左；非递归中序沿左链压栈，退栈访问后转向右子树。',
      '非递归后序用单栈和 last 指针：栈顶右子树存在且其根不是最后访问的结点时，先进入右子树；否则才能访问并弹出栈顶。',
      '四种遍历均为 O(n) 时间；不计输出，递归与显式栈辅助空间为 O(h)，层序队列为 O(w)，其中 w 为最大层宽。',
      '结点标识互异且序列相容时，先序或后序配合中序可唯一重建：取先序首项或后序末项为根，用其中序位置划分左右子树，再按子树大小拆分另一序列。',
      '层序配合中序也可唯一重建：取层序首项为根，按中序划分两组标识，再保持层序中的相对顺序把后续结点分到左右子树。',
    ],
    pitfalls: [
      '先序加后序一般不能唯一重建，例如两结点树无法区分唯一孩子在左还是在右；若标识重复，中序的根位置也可能不唯一。',
      '单栈后序判断右子树是否处理完要比较结点指针而非结点值，遍历本身允许值重复。',
    ],
    difficulty: '进阶',
    frequency: 5,
    tags: ['先序', '中序', '后序', '层序', '重建'],
    code: {
      language: 'C++',
      content: `#include <queue>
#include <stack>
#include <vector>

struct Node {
    int value;
    const Node* left = nullptr;
    const Node* right = nullptr;
};
enum class Order { Pre, In, Post };

void dfsRecursive(const Node* root, Order order, std::vector<int>& out) {
    if (!root) return;
    if (order == Order::Pre) out.push_back(root->value);
    dfsRecursive(root->left, order, out);
    if (order == Order::In) out.push_back(root->value);
    dfsRecursive(root->right, order, out);
    if (order == Order::Post) out.push_back(root->value);
}

std::vector<int> preorderIter(const Node* root) {
    std::vector<int> out;
    std::stack<const Node*> st;
    if (root) st.push(root);
    while (!st.empty()) {
        const Node* node = st.top();
        st.pop();
        out.push_back(node->value);
        if (node->right) st.push(node->right);
        if (node->left) st.push(node->left);
    }
    return out;
}

std::vector<int> inorderIter(const Node* root) {
    std::vector<int> out;
    std::stack<const Node*> st;
    const Node* cur = root;
    while (cur || !st.empty()) {
        while (cur) {
            st.push(cur);
            cur = cur->left;
        }
        cur = st.top();
        st.pop();
        out.push_back(cur->value);
        cur = cur->right;
    }
    return out;
}

std::vector<int> postorderIter(const Node* root) {
    std::vector<int> out;
    std::stack<const Node*> st;
    const Node* cur = root;
    const Node* last = nullptr;
    while (cur || !st.empty()) {
        if (cur) {
            st.push(cur);
            cur = cur->left;
        } else {
            const Node* node = st.top();
            if (node->right && node->right != last) {
                cur = node->right;
            } else {
                out.push_back(node->value);
                last = node;
                st.pop();
            }
        }
    }
    return out;
}

std::vector<int> levelOrder(const Node* root) {
    std::vector<int> out;
    std::queue<const Node*> q;
    if (root) q.push(root);
    while (!q.empty()) {
        const Node* node = q.front();
        q.pop();
        out.push_back(node->value);
        if (node->left) q.push(node->left);
        if (node->right) q.push(node->right);
    }
    return out;
}`,
      recallRanges: [[13, 18], [26, 30], [40, 47], [58, 70], [80, 84]],
    },
  },
  {
    id: 'ds-threaded-tree',
    subject: 'ds',
    chapter: '树与二叉树',
    title: '线索二叉树的构造与遍历',
    shortTitle: '线索二叉树',
    summary: '按指定遍历顺序把空指针域改为前驱或后继线索，并用标志位区分线索和孩子。',
    keyPoints: [
      '约定 ltag、rtag 为 0 表示孩子链，1 表示线索；只把空左指针用于前驱、空右指针用于后继，不覆盖实际孩子。',
      '中序线索化时维护刚访问的结点 pre：当前结点无左孩子则把左域连到 pre，pre 存在且无右孩子则把 pre 的右域连到当前结点；处理完再更新 pre。',
      '不设头结点时，第一个结点的前驱和最后一个结点的后继用空指针表示；最后访问结点的空右域也要标记为线索。',
      '求中序后继时，若右域是线索就直接跟随；若是右孩子就进入右子树，沿真实左孩子下探。中序线索化后，整趟中序遍历可用 O(1) 辅助空间和 O(n) 时间。',
    ],
    pitfalls: [
      '有线索的指针非空不代表存在孩子，沿指针下探前应检查标志位，否则可能走回祖先。',
      '前驱、后继取决于建立线索时指定的遍历次序；不能直接用中序找后继的规则走先序或后序线索树。',
    ],
    difficulty: '进阶',
    frequency: 4,
    tags: ['线索', '中序线索化', '前驱', '后继'],
  },
  {
    id: 'ds-tree-forest',
    subject: 'ds',
    chapter: '树与二叉树',
    title: '树、森林与二叉树的相互转换',
    shortTitle: '树与森林转换',
    summary: '按左孩子右兄弟规则编码树，在森林中还用右指针串联各棵树的根。',
    keyPoints: [
      '有序树中仅保留结点到第一个孩子的关系作为左链接，再把每个孩子连到自己的下一兄弟作为右链接；单棵树转换后的根没有右孩子。',
      '转换森林时，先对每棵树做相同转换，再按原森林顺序用右指针串联各树根，第一棵树的根是所得二叉树的根。',
      '逆转换时，从二叉树的根沿右链取得各树根；任一结点的左孩子是其第一个孩子，从该孩子沿右链枚举其余孩子。',
      '森林先序遍历等于所得二叉树的先序遍历；依次对森林中的每棵树做后根遍历，等于所得二叉树的中序遍历。',
    ],
    pitfalls: [
      '二叉树右链表示同层兄弟关系而不是原树里的父子关系；森林根的右链也不能当作第一棵树内部的结点。',
      '转换依赖原树孩子的左右次序；二叉树的结点度、深度一般不等于原树中的对应值。',
    ],
    difficulty: '基础',
    frequency: 4,
    tags: ['森林', '孩子兄弟表示法', '左孩子右兄弟'],
  },
  {
    id: 'ds-huffman',
    subject: 'ds',
    chapter: '树与二叉树',
    title: '哈夫曼树与最优前缀编码',
    shortTitle: '哈夫曼前缀编码',
    summary: '每次合并权值最小的两棵树，以最小带权路径长度构造二元前缀编码。',
    keyPoints: [
      '每个正权符号先作为一个叶子，每轮取出最小的两个权值并将其和放回；n≥2 时合并 n−1 次，最终有 n 个叶子和 n−1 个双孩子内部结点。',
      'WPL=Σ(wᵢ×lᵢ)，其中 lᵢ 是根到叶子的边数；每次合并使该子树内所有叶子的深度各加一，所以 WPL 也是所有合并权值之和。',
      '左右边分别记 0、1，根到符号叶子的路径组成编码；任何叶子都不是另一叶子的祖先，因此得到的编码具有前缀性质。',
      '代码用最小堆、按原序下标返回符号编码；建树为 O(n log n)，生成编码另需 O(n+L)，L 为所有编码的总长度。权值和 WPL 须能用 long long 表示。',
    ],
    pitfalls: [
      '同权值时合并选择可能不唯一，左右互换也会改变码字；最优 WPL 不因此改变。',
      '只有一个符号时，按树的边数计算 WPL 为 0，但实际码字可约定为 0；不要把这个特例的码长 1 混入树的 WPL。',
    ],
    difficulty: '进阶',
    frequency: 5,
    tags: ['哈夫曼', 'WPL', '最小堆', '前缀编码'],
    code: {
      language: 'C++',
      content: `#include <functional>
#include <queue>
#include <string>
#include <utility>
#include <vector>

struct HuffNode {
    int left;
    int right;
};
struct HuffmanResult {
    long long wpl = 0;
    std::vector<std::string> codes;
};

static void writeHuffmanCodes(int u, const std::vector<HuffNode>& nodes,
                              std::string& path, std::vector<std::string>& codes) {
    if (nodes[u].left == -1) {
        codes[u] = path.empty() ? "0" : path;
        return;
    }
    path.push_back('0');
    writeHuffmanCodes(nodes[u].left, nodes, path, codes);
    path.back() = '1';
    writeHuffmanCodes(nodes[u].right, nodes, path, codes);
    path.pop_back();
}

HuffmanResult huffman(const std::vector<long long>& weights) {
    const int n = static_cast<int>(weights.size());
    HuffmanResult result;
    result.codes.resize(n);
    if (n == 0) return result;

    std::vector<HuffNode> nodes(n, {-1, -1});
    using Item = std::pair<long long, int>;
    std::priority_queue<Item, std::vector<Item>, std::greater<Item>> heap;
    for (int i = 0; i < n; ++i) heap.emplace(weights[i], i);

    while (heap.size() > 1) {
        const auto [wa, a] = heap.top();
        heap.pop();
        const auto [wb, b] = heap.top();
        heap.pop();
        const int parent = static_cast<int>(nodes.size());
        nodes.push_back({a, b});
        result.wpl += wa + wb;
        heap.emplace(wa + wb, parent);
    }
    std::string path;
    writeHuffmanCodes(heap.top().second, nodes, path, result.codes);
    return result;
}`,
      recallRanges: [[18, 26], [41, 48]],
    },
  },
  {
    id: 'ds-union-find',
    subject: 'ds',
    chapter: '树与二叉树',
    title: '并查集的按秩合并与路径压缩',
    shortTitle: '并查集',
    summary: '父指针森林以根作为集合代表，按秩合并限制树高，路径压缩缩短以后的查找。',
    keyPoints: [
      '初始每个元素各成一棵树；根满足 parent[x]=x。两个元素的 find 返回值相同，当且仅当它们同属一个集合。',
      '合并先找两个根，将低秩根挂到高秩根下；两根等秩时任选其一为新根，并只增加新根的秩。',
      '路径压缩让 find 沿途经过的结点直接指向代表元；与按秩合并同用时，单次操作的均摊时间为 O(α(n))，初始化时间和存储均为 O(n)。',
      '对已同集合的元素执行 unite 返回 false，不改变连通关系；在只增边的无向图中，此返回值可用来判断新增边是否闭合成环。',
    ],
    pitfalls: [
      '不能把任意非根结点直接作为合并目标；也不能在根已经相同时再增加秩。',
      '路径压缩后不重新计算秩，秩不一定等于当前真实高度，也不是结点数；只增不减的并查集不能直接维护删边后的分裂。',
    ],
    difficulty: '进阶',
    frequency: 4,
    tags: ['并查集', '按秩合并', '路径压缩', '均摊复杂度'],
    code: {
      language: 'C++',
      content: `#include <numeric>
#include <utility>
#include <vector>

class DSU {
public:
    explicit DSU(int n) : parent(n), rank(n, 0) {
        std::iota(parent.begin(), parent.end(), 0);
    }

    int find(int x) {
        if (parent[x] != x) parent[x] = find(parent[x]);
        return parent[x];
    }

    bool unite(int a, int b) {
        a = find(a);
        b = find(b);
        if (a == b) return false;
        if (rank[a] < rank[b]) std::swap(a, b);
        parent[b] = a;
        if (rank[a] == rank[b]) ++rank[a];
        return true;
    }

private:
    std::vector<int> parent;
    std::vector<int> rank;
};`,
      recallRanges: [[12, 13], [17, 23]],
    },
  },
  {
    id: 'ds-graph-concepts',
    subject: 'ds',
    chapter: '图',
    title: '图的基本概念、顶点度与连通性',
    shortTitle: '图的度与连通',
    summary: '区分有向弧与无向边，通过度数、路径和极大连通子图刻画图的结构。',
    keyPoints: [
      '无向边的两个端点不区分先后，有向弧区分弧尾与弧头；含 V 个顶点的简单无向图至多有 V(V−1)/2 条边，简单有向图至多有 V(V−1) 条弧。',
      '无向图的度数之和为 2E；有向图的入度之和、出度之和均为 E，单个顶点的度为其入度加出度。',
      '无向图中任意两点之间均有路径即为连通；连通分量是按包含关系极大的连通子图。V>0 的连通无向图至少有 V−1 条边，恰有 V−1 条时为树。',
      '有向图中任意两点均可互相到达才是强连通；强连通分量是极大的强连通子图。忽略所有弧的方向后连通，仅能推出弱连通。',
    ],
    pitfalls: [
      '一个顶点能到达所有其他顶点，不意味着这些顶点都能返回它；判断强连通必须考虑方向。',
      '极大是不能再包含更多顶点形成同类子图，不是全图顶点数最大的分量；边数为 V−1 也须结合连通性才可判树。',
    ],
    difficulty: '基础',
    frequency: 4,
    tags: ['有向图', '顶点度', '连通分量', '强连通'],
  },
  {
    id: 'ds-graph-storage',
    subject: 'ds',
    chapter: '图',
    title: '图的四种存储结构及适用场景',
    shortTitle: '图的四种存储',
    summary: '在判边、枚举邻居、按方向查弧及维护边结点之间权衡存储结构。',
    keyPoints: [
      '邻接矩阵占用 Θ(V²) 空间，判定指定两点之间有无边为 O(1)，枚举一个顶点的邻接点需 O(V)；无向图矩阵对称，有向图通常约定行是弧尾、列是弧头。',
      '邻接表占用 Θ(V+E) 空间，有向图通常按出边存 E 个边表项，无向边在两个端点的表中各出现一次，共 2E 项；枚举某点的出边只扫描该点的表。',
      '十字链表用于有向图，一条弧只设一个弧结点，记录弧尾、弧头及各自链的下一弧；顶点同时保存首入弧和首出弧。',
      '邻接多重表用于无向图，一条边只设一个边结点；用 ivex、jvex 记录两个端点，用 ilink、jlink 分别串联这两个端点的关联边。',
    ],
    pitfalls: [
      '带权图可能有零权边，不能统一用 0 表示无边；若用 INF，必须与合法边权区分。',
      '普通邻接表不额外建逆表时，求有向顶点的入度可能要扫描全表；十字链表可单独沿入弧链访问。',
      '遍历邻接多重表时要根据当前顶点是 ivex 还是 jvex 选 ilink 或 jlink；若全图枚举每条无向边只需一次，还要防止从两个端点重复处理。',
    ],
    difficulty: '进阶',
    frequency: 4,
    tags: ['邻接矩阵', '邻接表', '十字链表', '邻接多重表'],
  },
  {
    id: 'ds-graph',
    subject: 'ds',
    chapter: '图',
    title: '图的 BFS、DFS 与遍历森林',
    shortTitle: 'BFS 与 DFS',
    summary: 'BFS 按边数分层，DFS 沿路径深入；遍历全图时从尚未访问的顶点继续启动。',
    keyPoints: [
      'BFS 用队列，首次发现顶点时立即标记入队；在无权图中令 dist[v]=dist[u]+1，可得到起点到 v 的最少边数。代码以 −1 表示不可达。',
      'DFS 用递归栈或显式栈回溯，沿尚未访问的邻接点递进；代码返回各顶点的 DFS 父结点，−1 为一棵遍历树的根，搜索中 −2 表示未发现。',
      '完整遍历使用邻接表需 O(V+E) 时间，使用邻接矩阵需 O(V²) 时间，访问标记、队列或栈共需 O(V) 辅助空间。',
      '无向图中遍历森林的树数等于连通分量数；有向图按出弧遍历时，DFS 树数会受启动顺序影响，不等于强连通分量数，也不一定是弱连通分量数。',
    ],
    pitfalls: [
      'BFS 若等到出队才标记，同一未出队的顶点可能被多个前驱重复入队；BFS 的最少边数也不能替代一般带权最短距离。',
      '只有一条弧 0→1 时先从 0 开始得到一棵 DFS 树，却有两个强连通分量；改从 1 开始会得到两棵 DFS 树，却仍只有一个弱连通分量。',
    ],
    difficulty: '进阶',
    frequency: 5,
    tags: ['BFS', 'DFS', '遍历森林', '连通分量'],
    code: {
      language: 'C++',
      content: `#include <queue>
#include <vector>

using Graph = std::vector<std::vector<int>>;

std::vector<int> bfsDistances(const Graph& adj, int s) {
    std::vector<int> dist(adj.size(), -1);
    std::queue<int> q;
    dist[s] = 0;
    q.push(s);
    while (!q.empty()) {
        const int u = q.front();
        q.pop();
        for (int v : adj[u]) {
            if (dist[v] != -1) continue;
            dist[v] = dist[u] + 1;
            q.push(v);
        }
    }
    return dist;
}

static void dfsVisit(const Graph& adj, int u, std::vector<int>& parent) {
    for (int v : adj[u]) {
        if (parent[v] != -2) continue;
        parent[v] = u;
        dfsVisit(adj, v, parent);
    }
}

std::vector<int> dfsForest(const Graph& adj) {
    std::vector<int> parent(adj.size(), -2);
    for (int u = 0; u < static_cast<int>(adj.size()); ++u) {
        if (parent[u] != -2) continue;
        parent[u] = -1;
        dfsVisit(adj, u, parent);
    }
    return parent;
}`,
      recallRanges: [[9, 10], [14, 18], [24, 28], [33, 37]],
    },
  },
  {
    id: 'ds-mst',
    subject: 'ds',
    chapter: '图',
    title: '最小生成树：Prim 与 Kruskal',
    shortTitle: '最小生成树',
    summary: '在连通带权无向图中，Prim 扩展一棵树，Kruskal 合并森林；二者都依据割性质选安全边。',
    keyPoints: [
      '跨越任一割的最轻边可包含在某棵 MST 中；若其权值严格小于该割的其他跨边，则该边在每棵 MST 中。MST 恰有 V−1 条边（V>0）。',
      'Prim 的 best[v] 是当前树与树外 v 之间的最轻边权，选择最小的 best 后只用新加入顶点的邻边更新；邻接矩阵实现时间为 O(V²)，适合稠密图。',
      'Kruskal 按权从小到大扫描边，只选连接两个不同并查集分量的边；排序加并查集的时间为 O(V+E log(E+1)+E α(V))。',
      '示例只返回总权值；Prim 用对称矩阵、NO_EDGE 表示缺边，Kruskal 用无向边列表。不连通时均返回空 optional；空图约定总权值为 0，边权允许为负，总权值的累加须在 long long 范围内。',
    ],
    pitfalls: [
      'Prim 比较的是跨割边的边权，不是起点到顶点的累积距离；MST 不保证任意两点在树上的路径最短。',
      '同权边可能导致不同的 MST，不能仅凭出现相同权值就断定不唯一；Kruskal 若在不连通图中保留所有成功合并的边，得到的是最小生成森林而非 MST。',
    ],
    difficulty: '进阶',
    frequency: 5,
    tags: ['Prim', 'Kruskal', '割性质', '并查集'],
    code: {
      language: 'C++',
      content: `#include <algorithm>
#include <limits>
#include <numeric>
#include <optional>
#include <utility>
#include <vector>

constexpr long long NO_EDGE = std::numeric_limits<long long>::max();

std::optional<long long> prim(const std::vector<std::vector<long long>>& weight) {
    const int n = static_cast<int>(weight.size());
    if (n == 0) return 0;
    std::vector<long long> best(n, NO_EDGE);
    std::vector<bool> used(n, false);
    best[0] = 0;
    long long total = 0;
    for (int i = 0; i < n; ++i) {
        int u = -1;
        for (int v = 0; v < n; ++v) {
            if (!used[v] && (u == -1 || best[v] < best[u])) u = v;
        }
        if (u == -1 || best[u] == NO_EDGE) return std::nullopt;
        used[u] = true;
        total += best[u];
        for (int v = 0; v < n; ++v) {
            if (!used[v] && weight[u][v] < best[v]) best[v] = weight[u][v];
        }
    }
    return total;
}

struct MstEdge {
    int u, v;
    long long weight;
};

std::optional<long long> kruskal(int n, std::vector<MstEdge> edges) {
    if (n <= 1) return 0;
    std::sort(edges.begin(), edges.end(), [](const MstEdge& a, const MstEdge& b) {
        return a.weight < b.weight;
    });
    std::vector<int> parent(n), size(n, 1);
    std::iota(parent.begin(), parent.end(), 0);
    auto find = [&](int x) {
        while (parent[x] != x) {
            parent[x] = parent[parent[x]];
            x = parent[x];
        }
        return x;
    };

    long long total = 0;
    int parts = n;
    for (const MstEdge& edge : edges) {
        int u = find(edge.u), v = find(edge.v);
        if (u == v) continue;
        if (size[u] < size[v]) std::swap(u, v);
        parent[v] = u;
        size[u] += size[v];
        total += edge.weight;
        if (--parts == 1) return total;
    }
    return std::nullopt;
}`,
      recallRanges: [[18, 22], [25, 27], [39, 41], [45, 49], [55, 61]],
    },
  },
  {
    id: 'ds-shortest-path',
    subject: 'ds',
    chapter: '图',
    title: '最短路径：Dijkstra 与 Floyd',
    shortTitle: '最短路径',
    summary: 'Dijkstra 在边权非负时求单源最短路；Floyd 逐步放宽中转点集合求全源最短路。',
    keyPoints: [
      'Dijkstra 初始化源点距离 0、其余为 INF，从最小堆中取当前最小暂定距离，并经出边尝试松弛；非负边权保证首次取出的有效距离已最短。',
      '邻接表加延迟删除二叉堆的 Dijkstra 时间为 O(V+E log(E+1))。Floyd 以 k 为最外层，依据 d[i][j]=min(d[i][j],d[i][k]+d[k][j]) 更新，时间 O(V³)，空间 O(V²)。',
      'Floyd 输入为直接边权矩阵：无边填 INF，重边取最小权；初始化对角线为原值和 0 的较小者，以保留负自环。正反两个方向分别初始化。',
      'Floyd 结束后 d[k][k]<0 表明存在从 k 出发再回到 k 的负权闭合走法；若 s 能到这种 k 且 k 能到 t，则 s 到 t 没有有限最短距离。',
      '两段代码限定边权绝对值不超过 ⌊INF/(V+1)⌋，让简单路径与 INF 分开。Floyd 跳过包含 INF 的相加，并将过小候选截到 −INF；受负环影响的结果须单独判定，不能把截断值当作距离。',
    ],
    pitfalls: [
      '有负权边时，即使没有负环也不能套用 Dijkstra；堆里可能有旧条目，弹出时须与当前距离比较。',
      'Floyd 不能先将 INF 与负权相加再检查可达性；检测到负环也不代表所有源汇对都没有最短路。',
    ],
    difficulty: '较难',
    frequency: 5,
    tags: ['Dijkstra', 'Floyd', '松弛', '负环'],
    code: {
      language: 'C++',
      content: `#include <algorithm>
#include <functional>
#include <limits>
#include <queue>
#include <utility>
#include <vector>

using Dist = long long;
using Arc = std::pair<int, Dist>;
using DistanceMatrix = std::vector<std::vector<Dist>>;
constexpr Dist INF = std::numeric_limits<Dist>::max() / 4;

std::vector<Dist> dijkstra(const std::vector<std::vector<Arc>>& adj, int s) {
    using Item = std::pair<Dist, int>;
    std::priority_queue<Item, std::vector<Item>, std::greater<Item>> heap;
    std::vector<Dist> dist(adj.size(), INF);
    dist[s] = 0;
    heap.emplace(0, s);
    while (!heap.empty()) {
        const auto [du, u] = heap.top();
        heap.pop();
        if (du != dist[u]) continue;
        for (const auto& [v, w] : adj[u]) {
            const Dist cand = du + w;
            if (cand >= dist[v]) continue;
            dist[v] = cand;
            heap.emplace(cand, v);
        }
    }
    return dist;
}

struct FloydResult {
    DistanceMatrix dist;
    std::vector<int> negativeVertices;
};

FloydResult floyd(DistanceMatrix dist) {
    const int n = static_cast<int>(dist.size());
    for (int i = 0; i < n; ++i) dist[i][i] = std::min<Dist>(dist[i][i], 0);
    for (int k = 0; k < n; ++k) {
        for (int i = 0; i < n; ++i) {
            if (dist[i][k] == INF) continue;
            for (int j = 0; j < n; ++j) {
                if (dist[k][j] == INF) continue;
                const Dist cand = std::max(-INF, dist[i][k] + dist[k][j]);
                if (cand < dist[i][j]) dist[i][j] = cand;
            }
        }
    }
    std::vector<int> negativeVertices;
    for (int i = 0; i < n; ++i) {
        if (dist[i][i] < 0) negativeVertices.push_back(i);
    }
    return {std::move(dist), std::move(negativeVertices)};
}

bool affectedByNegativeCycle(const FloydResult& result, int s, int t) {
    for (int k : result.negativeVertices) {
        if (result.dist[s][k] != INF && result.dist[k][t] != INF) return true;
    }
    return false;
}`,
      recallRanges: [[22, 28], [41, 50], [52, 54], [59, 61]],
    },
  },
  {
    id: 'ds-topological-sort',
    subject: 'ds',
    chapter: '图',
    title: 'AOV 网与拓扑排序',
    shortTitle: 'AOV 拓扑排序',
    summary: 'AOV 网用顶点表示活动、弧表示先后依赖，拓扑序必须让每条弧的弧尾早于弧头。',
    keyPoints: [
      'Kahn 算法先统计各顶点入度，将所有零入度顶点入队；每输出一个顶点，就删掉它的出弧，并把入度新变为 0 的后继入队。',
      '有向图存在拓扑序当且仅当它无环。若输出顶点数小于 V，剩余图中存在环；邻接表实现耗时 O(V+E)、额外空间 O(V)。',
      '无环时，只要某一步同时有多个零入度候选，就存在多个拓扑序；若每一步都只有一个候选，拓扑序唯一。',
      '也可用三色 DFS：访问到当前递归栈上的灰色结点说明有环，无环时按完成时刻的逆序输出顶点。',
    ],
    pitfalls: [
      '零入度表示没有未满足的前置依赖，不是没有后继；有多个源点时应全部纳入初始候选。',
      'Kahn 算法因环而停止时，已输出的前缀不等于全图拓扑序；代码用空 optional 表示有环，而空图有合法的空序列。',
    ],
    difficulty: '进阶',
    frequency: 4,
    tags: ['AOV', '拓扑排序', '入度', 'DAG'],
    code: {
      language: 'C++',
      content: `#include <optional>
#include <queue>
#include <vector>

std::optional<std::vector<int>> topologicalSort(const std::vector<std::vector<int>>& adj) {
    const int n = static_cast<int>(adj.size());
    std::vector<int> indegree(n, 0);
    for (const auto& edges : adj) {
        for (int v : edges) ++indegree[v];
    }

    std::queue<int> ready;
    for (int u = 0; u < n; ++u) {
        if (indegree[u] == 0) ready.push(u);
    }
    std::vector<int> order;
    while (!ready.empty()) {
        const int u = ready.front();
        ready.pop();
        order.push_back(u);
        for (int v : adj[u]) {
            if (--indegree[v] == 0) ready.push(v);
        }
    }
    if (static_cast<int>(order.size()) != n) return std::nullopt;
    return order;
}`,
      recallRanges: [[8, 10], [13, 15], [20, 25]],
    },
  },
  {
    id: 'ds-critical-path',
    subject: 'ds',
    chapter: '图',
    title: 'AOE 网与关键路径',
    shortTitle: 'AOE 关键路径',
    summary: 'AOE 网以顶点表示事件、带权弧表示活动；工期由最长的源汇路径决定。',
    keyPoints: [
      'AOE 网为 DAG，弧权 w 是非负活动时长。所有源点的 ve 为 0，按拓扑序对 u→v 更新 ve[v]=max(ve[v], ve[u]+w)。',
      '多源多汇等价于用零权弧连接超级源、超级汇。公共工期 T 是所有汇点 ve 的最大值（空网取 0），而非某个任选汇点的最早时间。',
      '将所有汇点的 vl 设为 T，按逆拓扑序对每个 u 取后继约束的最小值：vl[u]=min(vl[v]−w(u,v))，有后继时取其全部出弧。',
      '活动 u→v 的最早开始时间 e=ve[u]、最晚开始时间 l=vl[v]−w；时间余量为 l−e，等于 0 才是关键活动。',
      '代码返回工期、ve、vl 和关键活动的 (弧尾, 出边表下标)，可区分平行活动；有环返回空 optional，时间 O(V+E)，路径时长之和须在 long long 范围内。',
    ],
    pitfalls: [
      '不能把各汇点的 vl 分别设成各自 ve，否则较短的支路也会被误判为关键；逆推时取最小值以同时满足所有后继。',
      '两个端点都是关键事件，不足以推出两者之间的活动关键；必须算该弧的 e 和 l。若有多条关键路径，只缩短其中一条上的活动不一定能减少工期。',
    ],
    difficulty: '较难',
    frequency: 5,
    tags: ['AOE', '关键路径', '最早时间', '最晚时间', '时间余量'],
    code: {
      language: 'C++',
      content: `#include <algorithm>
#include <optional>
#include <queue>
#include <utility>
#include <vector>

struct Activity {
    int to;
    long long duration;
};
struct CriticalPathResult {
    long long duration;
    std::vector<long long> ve, vl;
    std::vector<std::pair<int, int>> critical;
};

std::optional<CriticalPathResult>
criticalPath(const std::vector<std::vector<Activity>>& adj) {
    const int n = static_cast<int>(adj.size());
    std::vector<int> indegree(n, 0), topo;
    for (const auto& edges : adj) {
        for (const auto& a : edges) ++indegree[a.to];
    }
    std::queue<int> ready;
    for (int u = 0; u < n; ++u) {
        if (indegree[u] == 0) ready.push(u);
    }

    std::vector<long long> ve(n, 0);
    long long duration = 0;
    while (!ready.empty()) {
        const int u = ready.front();
        ready.pop();
        topo.push_back(u);
        if (adj[u].empty()) duration = std::max(duration, ve[u]);
        for (const auto& a : adj[u]) {
            ve[a.to] = std::max(ve[a.to], ve[u] + a.duration);
            if (--indegree[a.to] == 0) ready.push(a.to);
        }
    }
    if (static_cast<int>(topo.size()) != n) return std::nullopt;

    std::vector<long long> vl(n, duration);
    for (auto it = topo.rbegin(); it != topo.rend(); ++it) {
        const int u = *it;
        for (const auto& a : adj[u]) {
            vl[u] = std::min(vl[u], vl[a.to] - a.duration);
        }
    }

    CriticalPathResult result{duration, std::move(ve), std::move(vl), {}};
    for (int u = 0; u < n; ++u) {
        for (int i = 0; i < static_cast<int>(adj[u].size()); ++i) {
            const auto& a = adj[u][i];
            const long long e = result.ve[u];
            const long long l = result.vl[a.to] - a.duration;
            if (e == l) result.critical.emplace_back(u, i);
        }
    }
    return result;
}`,
      recallRanges: [[35, 39], [41, 41], [43, 49], [55, 57]],
    },
  },
  {
    id: 'ds-binary-search',
    subject: 'ds',
    chapter: '查找',
    title: '折半查找、判定树与平均查找长度',
    shortTitle: '折半查找与判定树',
    summary: '每次比较中点后排除半个区间；判定树把成功和失败各自需要的关键字比较次数表示为路径长度。',
    keyPoints: [
      '折半查找要求关键字有序且能按下标随机访问；模板使用非降序数组和半开区间 [lo, hi)，未找到返回 −1，重复键只保证返回任一匹配下标。',
      '判定树与中点规则一致：递归取当前区间的中点为内部结点；根在第 1 层，成功次数等于命中结点的层数；每个外部结点代表一个可能的失败间隙，失败次数只数路径上的内部结点。',
      '互异的 n 个键有 n 个成功位置和 n+1 个失败间隙；各键等概率时，成功 ASL 为全部内部结点层数之和除以 n；各间隙等概率时，失败 ASL 为各外部结点所对应的比较次数之和除以 n+1。非等概率时用概率加权。',
      'n≥1 时最好成功比较 1 次，最多比较 ⌊log₂n⌋+1 次；等概率成功的平均时间为 Θ(log n)，迭代辅助空间为 Θ(1)。例如 n=7 时成功 ASL 为 17/7，失败 ASL 为 3。',
    ],
    pitfalls: [
      '不要把外部结点本身算作一次关键字比较；判定树每访问一个中点按一次三路关键字比较计，不能与源代码布尔表达式的求值次数混用。',
      '半开区间往左收缩用 hi=mid，往右用 lo=mid+1。模板要求元素个数不超过 INT_MAX；计算中点用 lo+(hi−lo)/2，不直接相加两端。',
    ],
    difficulty: '基础',
    frequency: 5,
    tags: ['折半查找', '判定树', 'ASL'],
    code: {
      language: 'C++',
      content: `#include <vector>

int binarySearch(const std::vector<int>& a, int key) {
    int lo = 0, hi = static_cast<int>(a.size());
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == key) return mid;
        if (a[mid] < key) lo = mid + 1;
        else hi = mid;
    }
    return -1;
}`,
      recallRanges: [[4, 9], [11, 11]],
    },
  },
  {
    id: 'ds-bst',
    subject: 'ds',
    chapter: '查找',
    title: '二叉排序树的查找、插入与删除',
    shortTitle: '二叉排序树',
    summary: '二叉排序树按关键字大小划分左右子树；操作成本由树高而非结点总数单独决定。',
    keyPoints: [
      '不存重复键时，任一结点的左子树所有键都更小、右子树所有键都更大，中序遍历严格递增。查找遇到空指针即失败，插入则在对应空位置添加叶结点。',
      '删除无孩子或只有一个孩子的结点时，用空树或唯一的孩子替代；有两个孩子时，用右子树最小键（也可用左子树最大键）覆盖待删键，再删除该后继（或前驱）的原结点。',
      '根在第 1 层时，成功查找的关键字比较次数等于目标层数。查找、插入、删除的时间均为 O(h)，近似平衡时 h=Θ(log n)，按有序键逐个插入可退化至 h=n。',
      '模板只存整数键，重复插入无效果，删除不存在的键不改树；节点由调用者持有的根管理，插入/删除都要接收返回的新根，最终释放剩余节点。',
    ],
    pitfalls: [
      '只检查父子大小不足以验证 BST，必须检查整个子树，或用严格递增的中序序列验证。',
      '双孩子删除不是覆盖关键字就结束；还要删除替代键的原节点并接回可能存在的孩子，不能遗漏对根指针的更新。',
    ],
    difficulty: '基础',
    frequency: 5,
    tags: ['BST', '二叉排序树', '中序后继'],
    code: {
      language: 'C++',
      content: `struct BstNode {
    int key;
    BstNode* left = nullptr;
    BstNode* right = nullptr;
};

const BstNode* bstFind(const BstNode* root, int key) {
    while (root && root->key != key) {
        root = key < root->key ? root->left : root->right;
    }
    return root;
}

BstNode* bstInsert(BstNode* root, int key) {
    if (!root) return new BstNode{key};
    if (key < root->key) root->left = bstInsert(root->left, key);
    else if (key > root->key) root->right = bstInsert(root->right, key);
    return root;
}

BstNode* bstErase(BstNode* root, int key) {
    if (!root) return nullptr;
    if (key < root->key) root->left = bstErase(root->left, key);
    else if (key > root->key) root->right = bstErase(root->right, key);
    else {
        if (!root->left || !root->right) {
            BstNode* child = root->left ? root->left : root->right;
            delete root;
            return child;
        }
        const BstNode* succ = root->right;
        while (succ->left) succ = succ->left;
        root->key = succ->key;
        root->right = bstErase(root->right, root->key);
    }
    return root;
}`,
      recallRanges: [[8, 11], [15, 18], [22, 24], [26, 34]],
    },
  },
  {
    id: 'ds-avl',
    subject: 'ds',
    chapter: '查找',
    title: 'AVL 树的四种旋转、最少结点与删除',
    shortTitle: 'AVL 树平衡旋转',
    summary: 'AVL 用严格的高度差约束保持对数树高；插入只需修复最低失衡处，删除可能逐层修复。',
    keyPoints: [
      '空树高为 0、叶高为 1，BF=左高−右高；AVL 既是 BST，又要求每个结点的 BF 属于 {−1,0,1}。',
      '失衡点 z 左重时，左孩子 BF≥0 用 LL（右旋 z），BF<0 用 LR（先左旋左孩子，再右旋 z）；z 右重时，右孩子 BF≤0 用 RR（左旋 z），BF>0 用 RL（先右旋右孩子，再左旋 z）。',
      '高度 h 的 AVL 最少结点数满足 N(0)=0、N(1)=1、N(h)=1+N(h−1)+N(h−2)（h≥2），即 N(h)=F(h+2)−1（F(0)=0、F(1)=1）；指数增长推出高度 O(log n)。',
      '插入后从修改处向上更新高度，最低失衡子树旋转后恢复插入前的高度；删除时若重侧孩子 BF=0，应作对应单旋，修复后该子树高度等于删除前的高度，不再向上传播高度下降；其余情形若高度仍下降就继续回溯。',
    ],
    pitfalls: [
      '旋转要接回中间子树，并先更新下降的旧根、再更新上升的新根；调用者必须把返回的新根接回父结点或整棵树的根。',
      '模板只做局部修复：两棵孩子子树须已经是 AVL 且高度缓存正确，失衡由一次插入或删除引起；单旋原语要求相应重侧孩子存在。',
    ],
    difficulty: '较难',
    frequency: 5,
    tags: ['AVL', '旋转', '平衡因子'],
    code: {
      language: 'C++',
      content: `#include <algorithm>

struct AvlNode {
    int key;
    int height = 1;
    AvlNode* left = nullptr;
    AvlNode* right = nullptr;
};

static int avlHeight(const AvlNode* p) { return p ? p->height : 0; }
static int avlBalance(const AvlNode* p) {
    return avlHeight(p->left) - avlHeight(p->right);
}
static void avlUpdate(AvlNode* p) {
    p->height = 1 + std::max(avlHeight(p->left), avlHeight(p->right));
}

AvlNode* avlRotateRight(AvlNode* y) {
    AvlNode* x = y->left;
    y->left = x->right;
    x->right = y;
    avlUpdate(y);
    avlUpdate(x);
    return x;
}

AvlNode* avlRotateLeft(AvlNode* x) {
    AvlNode* y = x->right;
    x->right = y->left;
    y->left = x;
    avlUpdate(x);
    avlUpdate(y);
    return y;
}

AvlNode* avlRebalance(AvlNode* z) {
    if (!z) return nullptr;
    avlUpdate(z);
    int bf = avlBalance(z);
    if (bf > 1) {
        if (avlBalance(z->left) < 0) z->left = avlRotateLeft(z->left);
        return avlRotateRight(z);
    }
    if (bf < -1) {
        if (avlBalance(z->right) > 0) z->right = avlRotateRight(z->right);
        return avlRotateLeft(z);
    }
    return z;
}`,
      recallRanges: [[12, 12], [15, 15], [19, 24], [28, 33], [38, 47]],
    },
  },
  {
    id: 'ds-red-black-tree',
    subject: 'ds',
    chapter: '查找',
    title: '红黑树的性质、插入与双黑修复',
    shortTitle: '红黑树与双黑',
    summary: '红黑树用等黑高和不相邻的红结点限制树高；旋转与重着色分别修复局部形状和颜色约束。',
    keyPoints: [
      '它是 BST；结点非红即黑，根和所有外部 NIL 叶为黑，红结点无红孩子；从任一结点到其后代 NIL 的各条路径包含相同数量的黑结点（计数口径固定）。无连续红结点使最长根到 NIL 路径不超过最短的两倍，查找、插入和删除均为 O(log n)。',
      '插入按 BST 位置放红结点。父黑直接结束；父红且叔红，则父和叔染黑、祖父染红并将冲突上移到祖父；父红且叔黑（含 NIL），先把内侧折线通过旋转父结点变成外侧直线，再染父黑、祖父红并旋转祖父。最后根染黑。',
      '删除两孩子结点时可用后继替代；判定是否修复要看实际被摘除位置上的原颜色。记 x 为补到该位置的孩子（可为 NIL）：摘红直接结束，摘黑而 x 红时把 x 染黑；摘黑且 x 黑产生一重额外的黑。若 x 到达根，直接去掉额外的黑。',
      '双黑 x 在左时，取父 p 的右孩子 s 为兄弟，s 的左孩子为近侄、右孩子为远侄。兄弟红：s 染黑、p 染红并左旋 p，重新取兄弟再分类；兄弟黑且两侄黑：s 染红，若 p 原红则染黑后结束，否则令 x=p 向上继续。',
      '兄弟黑、近侄红而远侄黑：近侄染黑、s 染红并右旋 s，重新取兄弟，转成远侄红；兄弟黑且远侄红：s 取 p 原色、p 与远侄染黑，再左旋 p 并消除双黑。x 在右时交换左右、近远侄按与 x 的相对位置定义；插入的左右情形也同样镜像。',
    ],
    pitfalls: [
      '双黑只是“该路径少一黑”的修复记号，不是结点的第三种颜色；NIL 仍为黑，修复时需能定位 x 的父结点，即使 x 是 NIL。',
      '兄弟红不表示一旋就修完；旋转后必须用新兄弟重判。双侄均黑也不必一律继续上溯，红父可直接补上这一黑。',
    ],
    difficulty: '较难',
    frequency: 4,
    tags: ['红黑树', '黑高', '双黑'],
  },
  {
    id: 'ds-b-tree-bplus',
    subject: 'ds',
    chapter: '查找',
    title: 'B 树与 B+ 树的阶、树高及分裂合并',
    shortTitle: 'B 树与 B+ 树',
    summary: '多路平衡树降低页访问层数；B 树的关键字可在内部命中，B+ 树把完整数据项集中到叶层。',
    keyPoints: [
      '统一约定 m≥3，阶 m 是结点最多孩子数，令 d=⌈m/2⌉。m 阶 B 树非根结点有 d−1 至 m−1 个键，内部非根有 d 至 m 个孩子；非空根至少 1 个键，根若非叶至少 2 个孩子；保存关键字的叶同层。',
      'B 树高度 h 按含关键字的层数计（根第 1 层，不数外部失败结点）：n 个键满足 2d^(h−1)−1≤n≤m^h−1。上界对应满分支，下界对应根 2 个孩子及非根最小占用，因此树高为对数级。',
      'B+ 树采用一种常见教材约定：内部每个孩子对应一条索引项，索引键为该孩子子树最大键；内部最多 m 项，叶也最多 m 条记录，非根均至少 d 项，根若非叶至少 2 项。查找选第一个最大键≥目标的孩子（不存在即失败），成功一定到有序、相互链接的叶层。h≥2 时叶记录数满足 2d^(h−1)≤n≤m^h；根即叶时为 1 至 m 条。',
      'B 树插入使结点溢出时，以中间键上移父结点并拆成两个结点；删除内部键可先用前驱或后继替换，再在叶上删，欠载则优先向有余量的相邻兄弟经父分隔键借，否则将父分隔键下移合并；父欠载继续向上处理。',
      '在上述 B+ 约定下，叶分裂只把两片叶的最大键复制到父索引，记录留在叶层并维护叶链；内部结点分裂时按孩子及其索引项成组移动。借用或合并后要更新父索引（必要时上溯），合并叶时不把父索引当记录插入。两类树均可因根分裂增高、因根只余一个孩子而收缩。',
    ],
    pitfalls: [
      'B 树有 q 个关键字的内部结点对应 q+1 个孩子；不能套到本条 B+ 约定。若题面改用 q 个分隔键、q+1 个孩子（例如用右侧子树最小键作分隔），应按题设重算容量并判断下行方向。',
      'B+ 树索引键相等不代表找到记录；若题目把树高定义成边数，或把 B 树的外部失败结点算作一层，须先换算高度口径再用公式。',
    ],
    difficulty: '较难',
    frequency: 5,
    tags: ['B 树', 'B+ 树', '分裂合并', '树高'],
  },
  {
    id: 'ds-hash',
    subject: 'ds',
    chapter: '查找',
    title: '散列函数、冲突处理与 ASL 计数',
    shortTitle: '散列与 ASL',
    summary: '散列把关键字映射到桶或槽；冲突解决规则决定查找路径，ASL 要从实际路径计数。',
    keyPoints: [
      '常见散列函数有直接定址、除留余数（如 H(k)=k mod p，地址须落入表内）和数字分析等。装填因子 α=n/m，n 是现存键数，m 是桶数或槽数；拉链的 α 可大于 1，开放定址不能。',
      '拉链法只在目标桶中比较关键字；线性探测按槽逐一循环，易出现一次聚集；还可用平方探测或双散列。探测按模取址，双散列要使非零步长与表长互素才可遍历所有槽。',
      '等概率成功 ASL 的分母是 n 个现存关键字，逐个沿实际路径查到命中为止；开放定址若按槽访问计，沿途墓碑也要数。拉链失败若等概率落入 m 个桶，按关键字比较次数计为链长总和除以 m（空链 0 次）。',
      '开放定址失败在固定探测次序仅由初始地址决定时，等概率按 m 个起始地址求和再除以 m；双散列一般要按起点与步长的联合分布加权。按槽访问计，首个从未使用槽及途中墓碑均计一次；若题设只计与现存键的比较，则空槽和墓碑都不计。',
      '开放定址查找遇到从未使用的槽，或穷尽该键规则规定的完整探测序列，才可判失败；删除用墓碑保留探测链。集合插入可记住首个墓碑，但先继续探测排除重键，再复用墓碑。',
      '例：m=5，H(k)=k mod 5，线性探测依次插入 0、5 到槽 0、1，其他槽从未使用。按访问槽计，成功 ASL=(1+2)/2；失败 ASL=(3+2+1+1+1)/5。',
    ],
    pitfalls: [
      '不能把墓碑当成从未使用的槽，也不能假定每一种平方探测序列都能访问全部槽；表满或探测序列受限时，需用有限步数结束。',
      '成功用实际键数作分母；失败不能按现有键数或全表空槽数平均。计数之前先确认题目要求的是槽访问、关键字比较还是其他成本。',
    ],
    difficulty: '进阶',
    frequency: 5,
    tags: ['散列表', '拉链法', '开放定址', 'ASL'],
  },
  {
    id: 'ds-insertion-shell-sort',
    subject: 'ds',
    chapter: '排序',
    title: '直接插入排序与希尔排序',
    shortTitle: '插入与希尔排序',
    summary: '直接插入维护有序前缀；希尔排序先对间隔较远的子序列做插入，最后用间隔 1 完成全局排序。',
    keyPoints: [
      '直接插入把待插入记录存为临时值，只右移严格大于它的记录，最后填入空位；有序前缀中的相等记录不跨越，因而稳定。',
      '标准直接插入中，右移总数就是原序列的逆序对数；最好 Θ(n)，均匀随机互异输入的平均和逆序的最坏均为 Θ(n²)，辅助空间 Θ(1)。',
      '一次增量 g 的希尔趟对下标模 g 相同的子序列分别做直接插入，末趟必须 g=1。模板用 n/2 开始逐次折半（整数除法），辅助空间 Θ(1)；折半增量最好 Θ(n log n)、最坏 Θ(n²)，平均分析取决于增量序列与输入分布。',
    ],
    pitfalls: [
      '插入条件若误写为大于等于，直接插入也会不稳定；希尔即使每组严格比较，相等记录也可能跨组变序。例如增量 2 时 [2a,2b,1,3] 会先变为 [1,2b,2a,3]。',
      '模板的分组步长始终为正，使用无符号下标时必须先检查 j≥gap 才能求 j−gap。折半增量的复杂度不能当作所有增量的结论。',
    ],
    difficulty: '基础',
    frequency: 4,
    tags: ['直接插入', '希尔排序', '增量', '稳定性'],
    code: {
      language: 'C++',
      content: `#include <cstddef>
#include <vector>

static void insertionPass(std::vector<int>& a, std::size_t gap) {
    for (std::size_t i = gap; i < a.size(); ++i) {
        int key = a[i];
        std::size_t j = i;
        while (j >= gap && a[j - gap] > key) {
            a[j] = a[j - gap];
            j -= gap;
        }
        a[j] = key;
    }
}

void insertionSort(std::vector<int>& a) {
    insertionPass(a, 1);
}

void shellSort(std::vector<int>& a) {
    for (std::size_t gap = a.size() / 2; gap > 0; gap /= 2) {
        insertionPass(a, gap);
    }
}`,
      recallRanges: [[6, 12], [17, 17], [21, 23]],
    },
  },
  {
    id: 'ds-quicksort',
    subject: 'ds',
    chapter: '排序',
    title: '冒泡排序与快速排序的划分',
    shortTitle: '冒泡与快排划分',
    summary: '冒泡用相邻交换逐趟定尾；快排通过原地划分使枢轴就位，再递归处理其两侧。',
    keyPoints: [
      '升序冒泡从左往右只交换严格逆序的相邻记录，每趟把未就位部分的最大记录送到右端；一趟零交换即可结束，所以稳定，最好 Θ(n)，均匀随机互异输入的平均和最坏 Θ(n²)，辅助空间 Θ(1)。',
      '模板用末元素为枢轴，扫描闭区间 [left,right−1]，维护 [left,p) 小于枢轴、[p,i) 大于等于枢轴；结束交换 a[p] 与枢轴，返回枢轴最终位置 p。递归区间是 [left,p−1] 与 [p+1,right]。',
      '每趟划分 Θ(区间长度)。均衡分割的最好时间为 Θ(n log n)；均匀随机互异输入下平均 Θ(n log n)；每次只除去一个枢轴时最坏 Θ(n²)。此双递归模板的辅助栈最好/平均分别为 Θ(log n)/期望 Θ(log n)，最坏 Θ(n)。',
      '快排通常不稳定，本模板可把 [2a,2b,1] 划成 [1,2b,2a]。全相等也会使此二路划分退化；大量重复键可改用三路划分，递归只处理小于和大于枢轴的两段。',
    ],
    pitfalls: [
      '冒泡若对相等键也做交换便不再稳定；没有零交换短路的版本也没有线性的最好时间。',
      '别把不同划分模板的返回值混用：这里 p 是实际枢轴下标，不是两区间的简单分界。模板要求 n≤INT_MAX，非空区间下标有效；全表调用用 left=0、right=转成 int 后的长度减 1。',
    ],
    difficulty: '进阶',
    frequency: 5,
    tags: ['冒泡排序', '快速排序', '划分', '稳定性'],
    code: {
      language: 'C++',
      content: `#include <utility>
#include <vector>

int quickPartition(std::vector<int>& a, int left, int right) {
    int pivot = a[right];
    int p = left;
    for (int i = left; i < right; ++i) {
        if (a[i] < pivot) {
            std::swap(a[i], a[p]);
            ++p;
        }
    }
    std::swap(a[p], a[right]);
    return p;
}

void quickSort(std::vector<int>& a, int left, int right) {
    if (left >= right) return;
    int p = quickPartition(a, left, right);
    quickSort(a, left, p - 1);
    quickSort(a, p + 1, right);
}

void bubbleSort(std::vector<int>& a) {
    for (int end = static_cast<int>(a.size()) - 1; end > 0; --end) {
        bool swapped = false;
        for (int i = 0; i < end; ++i) {
            if (a[i] > a[i + 1]) {
                std::swap(a[i], a[i + 1]);
                swapped = true;
            }
        }
        if (!swapped) break;
    }
}`,
      recallRanges: [[5, 14], [18, 21], [26, 33]],
    },
  },
  {
    id: 'ds-selection-heap-sort',
    subject: 'ds',
    chapter: '排序',
    title: '简单选择排序、建堆与堆排序',
    shortTitle: '选择与堆排序',
    summary: '简单选择逐趟扫描选最小；堆排序用数组中的最大堆快速选出最大记录并放到末尾。',
    keyPoints: [
      '简单选择每趟选出未排序区间中的最小记录再与首位交换，固定比较 n(n−1)/2 次，至多 n−1 次交换；辅助空间 Θ(1)，交换版不稳定。',
      '升序堆排序先建最大堆，重复交换根与堆尾、缩短堆、下沉新根；选较大的孩子与根比较，保证下沉后父键仍不小于另一孩子。单次调整最坏 O(log n)。',
      '从最后一个非叶结点起自底向上建堆，各结点只下沉至本子树高度；高度 t 的结点数至多 O(n/2^t)，加权求和为 O(n)，遍历非叶结点也给出 Ω(n)，故建堆 Θ(n)。逐个插入建堆的最坏时间则为 Θ(n log n)。',
      '迭代堆排序辅助空间 Θ(1)，通常不稳定；互异键的标准分析下最好、平均和最坏都是 Θ(n log n)。允许等键时，本模板在全相等输入中可立即停止每次下沉，最好为 Θ(n)。',
    ],
    pitfalls: [
      '完全二叉树是堆的形状约束，不代表数组已经全局排序；根与堆尾互换后只修复缩小后的堆，不访问已就位尾部。',
      '不能把每个结点都按满树高计算来断言自底向上建堆是 Θ(n log n)。模板用 0 下标、堆范围 [0,count)，要求 n≤INT_MAX。',
    ],
    difficulty: '进阶',
    frequency: 5,
    tags: ['简单选择', '堆排序', '建堆', '下沉'],
    code: {
      language: 'C++',
      content: `#include <utility>
#include <vector>

void siftDown(std::vector<int>& a, int root, int count) {
    while (root < count / 2) {
        int child = 2 * root + 1;
        if (child + 1 < count && a[child + 1] > a[child]) ++child;
        if (a[root] >= a[child]) break;
        std::swap(a[root], a[child]);
        root = child;
    }
}

void heapSort(std::vector<int>& a) {
    int n = static_cast<int>(a.size());
    for (int i = n / 2; i > 0; --i) siftDown(a, i - 1, n);
    for (int end = n - 1; end > 0; --end) {
        std::swap(a[0], a[end]);
        siftDown(a, 0, end);
    }
}

void selectionSort(std::vector<int>& a) {
    const int n = static_cast<int>(a.size());
    for (int i = 0; i + 1 < n; ++i) {
        int smallest = i;
        for (int j = i + 1; j < n; ++j) {
            if (a[j] < a[smallest]) smallest = j;
        }
        if (smallest != i) std::swap(a[i], a[smallest]);
    }
}`,
      recallRanges: [[5, 10], [16, 19], [26, 30]],
    },
  },
  {
    id: 'ds-merge-sort',
    subject: 'ds',
    chapter: '排序',
    title: '二路归并排序与稳定合并',
    shortTitle: '二路归并排序',
    summary: '二路归并把两段有序记录合成一段；相等时左段优先可保持原有相对次序。',
    keyPoints: [
      '合并相邻有序段 [lo,mid)、[mid,hi) 时，比较段首并写入较小者；相等先取左段，一段耗尽后复制另一段余项。两段非空时一共最多 hi−lo−1 次关键字比较。',
      '自顶向下先递归排序左右，再合并；自底向上从长度为 1 的段开始，逐趟成对合并并将段长倍增，末段可以更短。',
      '标准数组版每层移动 Θ(n) 条记录、层数 Θ(log n)，不跳过已整体有序区间时，最好、平均、最坏时间均为 Θ(n log n)。共享 Θ(n) 的缓冲，另需 Θ(log n) 的递归栈。',
    ],
    pitfalls: [
      '相等时若先取右段，即使每个子段内部稳定，也可能改变整表中等键记录的原顺序。',
      '数组合并时不能直接覆盖尚未读取的原位置；模板用独立缓冲且要求 n≤INT_MAX。若题目提供有序时跳过合并的优化，最好时间可变为 Θ(n)。',
    ],
    difficulty: '进阶',
    frequency: 5,
    tags: ['归并排序', '分治', '稳定性'],
    code: {
      language: 'C++',
      content: `#include <algorithm>
#include <vector>

static void mergeRuns(std::vector<int>& a, std::vector<int>& tmp, int lo, int mid, int hi) {
    int i = lo, j = mid, k = lo;
    while (i < mid && j < hi) {
        if (a[i] <= a[j]) tmp[k++] = a[i++];
        else tmp[k++] = a[j++];
    }
    while (i < mid) tmp[k++] = a[i++];
    while (j < hi) tmp[k++] = a[j++];
    std::copy(tmp.begin() + lo, tmp.begin() + hi, a.begin() + lo);
}

static void mergeSortRange(std::vector<int>& a, std::vector<int>& tmp, int lo, int hi) {
    if (hi - lo <= 1) return;
    int mid = lo + (hi - lo) / 2;
    mergeSortRange(a, tmp, lo, mid);
    mergeSortRange(a, tmp, mid, hi);
    mergeRuns(a, tmp, lo, mid, hi);
}

void mergeSort(std::vector<int>& a) {
    std::vector<int> tmp(a.size());
    mergeSortRange(a, tmp, 0, static_cast<int>(a.size()));
}`,
      recallRanges: [[5, 12], [16, 20], [24, 25]],
    },
  },
  {
    id: 'ds-radix-sort',
    subject: 'ds',
    chapter: '排序',
    title: '基数排序的分配、收集与稳定性',
    shortTitle: '基数排序',
    summary: '基数排序不直接比较完整键；LSD 从低位到高位逐位稳定排序，使高位主导且低位的既有顺序得以保留。',
    keyPoints: [
      'LSD 从最低有效位开始，按当前位分配到 r 个桶、桶内保持进入顺序，再按桶号递增收集；归纳得每趟后已按处理过的低位排序。MSD 则先按高位分组，在各桶中递归处理余位。',
      '数组模板用计数排序完成一趟：频数累加得到各桶的右边界（开区间端点），从源数组末端向前放入，每次先递减对应端点，同桶的相对顺序不变。',
      '对 n 条记录、基数 r、处理 d 位的 LSD，每趟 Θ(n+r)，总时间 Θ(d(n+r))，本实现的辅助空间 Θ(n+r)。增大 r 可减少位数，但清理/扫描桶和桶空间的代价会增加。',
      '示例只收 unsigned，以十进制位为键、缺失高位补 0。最大键没有下一位时就停，再乘 10 只在乘积不超过最大键时发生。带卫星数据时应移动整条记录，才体现稳定性。',
    ],
    pitfalls: [
      '用右边界回填却从前往后扫描会反转桶内顺序，LSD 的后一趟可能破坏前一趟；若想顺扫，要改用各桶的左边界。',
      '不能把负数直接按模板处理；也不能不注明位数和基数就称基数排序一定是线性时间。',
    ],
    difficulty: '进阶',
    frequency: 4,
    tags: ['基数排序', 'LSD', '计数排序', '稳定性'],
    code: {
      language: 'C++',
      content: `#include <algorithm>
#include <array>
#include <cstddef>
#include <vector>

void radixSort(std::vector<unsigned>& a) {
    if (a.empty()) return;
    unsigned maxKey = *std::max_element(a.begin(), a.end());
    std::vector<unsigned> out(a.size());
    for (unsigned place = 1;;) {
        std::array<std::size_t, 10> end{};
        for (unsigned key : a) ++end[(key / place) % 10];
        for (std::size_t i = 1; i < end.size(); ++i) end[i] += end[i - 1];
        for (std::size_t i = a.size(); i > 0; --i) {
            unsigned key = a[i - 1];
            out[--end[(key / place) % 10]] = key;
        }
        a.swap(out);
        if (maxKey / place < 10) break;
        place *= 10;
    }
}`,
      recallRanges: [[11, 18], [19, 20]],
    },
  },
  {
    id: 'ds-sort-comparison',
    subject: 'ds',
    chapter: '排序',
    title: '内部排序的时间、空间与稳定性横向比较',
    shortTitle: '内部排序选型',
    summary: '按最好、平均、最坏分别比较时间，再结合稳定性、辅助空间和输入特征选择算法。',
    keyPoints: [
      '下列时间三元组依次为“最好、平均、最坏”，把单次比较与移动视为常数，平均默认均匀随机的互异关键字排列；稳定是指保留等键记录原有相对次序。',
      '直接插入、可提前退出的冒泡：(Θ(n), Θ(n²), Θ(n²))，均稳定且辅助空间 Θ(1)；交换式简单选择：(Θ(n²), Θ(n²), Θ(n²))，辅助空间 Θ(1)、不稳定，但交换次数为 O(n)。',
      '折半增量希尔：最好 Θ(n log n)，最坏 Θ(n²)，平均依赖增量及输入分布（此版本可用 O(n²) 作上界，不给统一紧界）；辅助空间 Θ(1)，不稳定。',
      '普通双递归二路快排：(Θ(n log n), Θ(n log n), Θ(n²))，不稳定；辅助栈平均 Θ(log n)、最坏 Θ(n)。最大堆升序排序：互异键下三种都是 Θ(n log n)，迭代辅助空间 Θ(1)，不稳定；若允许等键并在不需下沉时早停，最好可为 Θ(n)。',
      '标准数组二路归并：(Θ(n log n), Θ(n log n), Θ(n log n))，辅助空间 Θ(n)，左段优先时稳定。稳定 LSD 基数排序固定处理 d 位、基数 r 时三者都是 Θ(d(n+r))，辅助空间 Θ(n+r)。',
      '近乎有序时优先考虑直接插入；需稳定且保证 Θ(n log n) 时可选归并；需常量辅助空间且保证 O(n log n) 上界时可选迭代堆排序。基于比较的排序在互异键上最坏至少需要 ⌈log₂(n!)⌉ 次比较，基数排序不受同一模型限制。',
    ],
    pitfalls: [
      '“原地划分”不代表整个快排耗用常量辅助空间；若先递归较短一侧、用循环处理较长一侧，才可把最坏栈深限制到 O(log n)。',
      '稳定性常由相等项的实现细节改变，最好时间也受优化和题设影响；不要把平均 Θ(n log n) 写成所有输入均有这个上界。',
    ],
    difficulty: '进阶',
    frequency: 5,
    tags: ['排序比较', '复杂度', '稳定性', '辅助空间'],
  },
  {
    id: 'ds-external-sort',
    subject: 'ds',
    chapter: '排序',
    title: '外部排序的多路归并、败者树与最佳归并树',
    shortTitle: '外部排序与归并树',
    summary: '外排先生成磁盘有序段再多路归并，首要成本是块读写；败者树减少比较，最佳归并树减少重复读写的总权重。',
    keyPoints: [
      '设 B 条记录占一块、内存有 M 个块缓冲。普通单缓冲 k 路归并需 k 个输入块和 1 个输出块，2≤k≤M−1；对 R 个初始段，按轮尽量平衡归并最多 ⌈logₖR⌉ 轮。',
      '每轮从各段当前首项选最小者写入输出，段耗尽视为正无穷；败者树建树 Θ(k)，内部保存比赛败者、另记全局胜者，只有刚输出记录所在的那一路取下一条并沿其至根的路径重赛，调整 O(log k)，线性扫描选最小则为 Θ(k)。',
      '置换-选择用容量 P 条记录的工作区生成初始段：从当前段候选小堆输出最小项，新读入键不小于本段末项则仍可进入本段，否则冻结到下段；当前候选耗尽就开启下一段并解冻，到输入结束仍要排空。长的独立同分布随机输入（键近似无重复）平均段长约 2P，严格递减时每段最多 P 条，非降序可生成一段。',
      '段长不等时，在固定 k 路上限的线性成本模型中按段长建 k 叉哈夫曼式最佳归并树：若 R>1，补 z=((k−1)−((R−1) mod (k−1))) mod (k−1) 个权为 0 的虚段，使总叶数减 1 能被 k−1 整除，再反复取最轻的 k 段合并；虚段不实际读写。',
      '若每块 B 条、忽略段尾碎块，设 wᵢ 为初始段记录数、dᵢ 为归并深度，则物化归并读写约 2Σ(wᵢdᵢ)/B 块；权值直接用可加的块数时为 2Σ(wᵢdᵢ)。精确计算应对每次归并的各输入段分别向上取整计读块，再对输出段长度向上取整计写块。',
    ],
    pitfalls: [
      '统计全程块 I/O 时还要计入初始段生成的输入读和段写；每个物化归并结果都应写盘，最终结果若直接送下游则不计该次写盘。少比较不等于少读写。',
      '补 0 段是满足满 k 叉树叶数条件，不是补到 k 的幂；置换-选择的约 2P 是典型随机条件的平均值，并非所有输入的保证。',
    ],
    difficulty: '较难',
    frequency: 5,
    tags: ['外部排序', '败者树', '置换-选择', '最佳归并树', '块 I/O'],
  },
];
