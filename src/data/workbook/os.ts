import type { PracticeQuestion } from './types'

const questions: PracticeQuestion[] = [
  {
    id: 'os-01',
    subject: 'os',
    chapter: '内存管理',
    type: 'choice',
    difficulty: 'easy',
    stem: '对同一页面引用串，各方案的页框均初始为空。Belady 异常指增加分配页框数后，缺页次数反而增加。在 FIFO、OPT、LRU 三种页面置换算法中，哪一项描述正确？',
    options: [
      { key: 'A', text: '只有 FIFO 可能出现 Belady 异常' },
      { key: 'B', text: '只有 OPT 可能出现 Belady 异常' },
      { key: 'C', text: '只有 LRU 可能出现 Belady 异常' },
      { key: 'D', text: 'FIFO、OPT、LRU 都可能出现 Belady 异常' },
    ],
    answer: 'A',
    analysis: '正确答案为 A。FIFO 按装入先后淘汰，命中时不调整队列，不具有栈包含性质，因此可能出现 Belady 异常。例如引用串 1,2,3,4,1,2,5,1,2,3,4,5 从空页框开始，FIFO 使用 3 个页框缺页 9 次，使用 4 个页框缺页 10 次。OPT 与 LRU 是栈算法，增加页框不会增加缺页次数。B 将最优置换 OPT 误判为有异常；C 将根据最近访问次序置换的 LRU 与 FIFO 混淆；D 忽视 OPT、LRU 的栈性质。注意“FIFO 可能出现”不等于每个引用串增加页框都会出现异常。',
    relatedKnowledgeIds: ['os-replacement'],
  },
  {
    id: 'os-02',
    subject: 'os',
    chapter: '进程与线程',
    type: 'open',
    difficulty: 'medium',
    stem: '一个生产者与一个消费者共享容量为正整数 N 的环形缓冲区 buffer[0..N-1]，初始为空，写入下标 in 与读取下标 out 均为 0。请用原子、阻塞型 P/V 操作给出完整伪代码，使用 empty、full、mutex 三个信号量并说明初值、环形下标更新及同步互斥关系。解释为什么生产者 P(empty)、消费者 P(full) 必须位于各自的 P(mutex) 之前，并分别分析缓冲满、缓冲空时颠倒顺序导致的死锁。',
    answer: `完整伪代码见下方参考代码，生产和消费产品的本地工作放在缓冲区临界区之外。
1. 初始化 empty=N、full=0、mutex=1。empty 控制可申请的空槽，full 控制可申请的产品，mutex 保证共享缓冲操作互斥；in=out=0。
2. 生产者先生成本地产品，再 P(empty) 申请空槽、P(mutex) 进入临界区，写 buffer[in]，令 in=(in+1) mod N。随后 V(mutex) 退出临界区、V(full) 发布一个可取产品。
3. 消费者先 P(full) 申请产品、P(mutex) 进入临界区，将 buffer[out] 复制到本地变量，令 out=(out+1) mod N。随后 V(mutex) 退出临界区、V(empty) 释放一个空槽，最后在临界区外消费本地产品。
4. 正确顺序使线程在等待空槽或产品时不持有 mutex，对方仍可进入缓冲区改变状态。P(empty)/V(empty) 与 P(full)/V(full) 实现数量同步，双方 P(mutex)/V(mutex) 实现互斥。
5. 若生产者先 P(mutex) 再 P(empty)，缓冲满时 empty=0，生产者持有 mutex 等空槽；消费者即使通过 P(full)，也会等 mutex，无法取走产品并 V(empty)。双方形成循环等待而死锁。
6. 若消费者先 P(mutex) 再 P(full)，缓冲空时 full=0，消费者持有 mutex 等产品；生产者即使通过 P(empty)，也会等 mutex，无法写入产品并 V(full)，同样死锁。
7. N=1 时下标更新后始终为 0，方案仍正确：是否可读或可写由 full/empty 决定，而不是仅凭 in==out 判断。`,
    scoringPoints: [
      '正确初始化 empty=N、full=0、mutex=1，并说明数量同步与互斥职责。',
      '生产者按 P(empty) 再 P(mutex) 的顺序申请资源，不在等待空槽时占有缓冲锁。',
      '生产者写 buffer[in]，用 (in+1) mod N 更新下标，再 V(mutex)、V(full)。',
      '消费者按 P(full) 再 P(mutex) 的顺序申请资源，不在等待产品时占有缓冲锁。',
      '消费者复制 buffer[out] 到本地变量，用 (out+1) mod N 更新下标，再 V(mutex)、V(empty)。',
      '将生产产品和消费本地产品安排在临界区外，并用计数信号量正确区分空与满。',
      '解释缓冲满时生产者先持 mutex 再等 empty，使消费者无法取出产品释放空槽，形成死锁。',
      '解释缓冲空时消费者先持 mutex 再等 full，使生产者无法放入产品发布 full，形成死锁。',
    ],
    analysis: '步骤提示：先确定两种资源的初始数量，再分别写“申请数量资源→加互斥锁→操作缓冲及下标→解锁→通知对方”。易错点：empty、full 不是互斥锁；不能把 P(mutex) 放在可能阻塞的 P(empty/full) 之前；不能漏掉模 N 更新或写反 V(full)、V(empty)；不能在尚未写入产品时先通知消费者。单槽缓冲及下标回绕均适用，in==out 既可能表示空也可能表示满，不能单独据此决定读写。死锁解释必须指出持有的 mutex 与等待的数量资源，以及对方为何无法释放该资源。',
    codeAnswer: {
      language: '伪代码',
      content: `常量 N 为正整数
共享产品数组 buffer[0..N-1]
共享整数 in = 0, out = 0
共享信号量 empty = N, full = 0, mutex = 1
// P 为原子阻塞等待操作；V 为原子释放并按需唤醒操作。

生产者进程:
    本地产品 item
    while true:
        item = 生产一个产品()
        P(empty)
        P(mutex)
        buffer[in] = item
        in = (in + 1) mod N
        V(mutex)
        V(full)

消费者进程:
    本地产品 item
    while true:
        P(full)
        P(mutex)
        item = buffer[out]
        out = (out + 1) mod N
        V(mutex)
        V(empty)
        消费产品(item)`,
    },
    relatedKnowledgeIds: ['os-semaphore', 'os-mutual-exclusion'],
  },
]

export default questions
