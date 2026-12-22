import type { PracticeQuestion } from './types'

const questions: PracticeQuestion[] = [
  {
    id: 'ds-01',
    subject: 'ds',
    chapter: '线性表',
    type: 'choice',
    difficulty: 'easy',
    stem: '一个用数组连续存储的顺序表含 n 个元素，容量足够，不涉及扩容。按有效下标随机访问一个元素，并在 n+1 个合法位置中等概率选择一个位置插入新元素。按常见考试记法，用 O 表示最紧的时间复杂度，随机访问和插入的平均时间复杂度依次是什么？',
    options: [
      { key: 'A', text: 'O(1)，O(1)' },
      { key: 'B', text: 'O(1)，O(n)' },
      { key: 'C', text: 'O(n)，O(1)' },
      { key: 'D', text: 'O(n)，O(n)' },
    ],
    answer: 'B',
    analysis: '正确答案为 B。数组中第 i 个元素的地址可由基址加 i 乘元素大小直接算出，随机访问为 O(1)，无须从表头扫描。插入位置用 0 到 n 编号，在位置 i 插入需后移 n-i 个元素，平均移动次数为 [n+(n-1)+…+0]/(n+1)=n/2，因此平均插入为 O(n)；更精确的紧确量级分别为 Θ(1)、Θ(n)。A 把仅在表尾插入的特殊情况当成平均情况；C 同时颠倒了访问与插入的复杂度；D 把数组随机访问误认为链式逐结点定位。题设已排除扩容，不能把扩容成本混入计算。',
    relatedKnowledgeIds: ['ds-sequential-vs-singly-linked-list'],
  },
  {
    id: 'ds-02',
    subject: 'ds',
    chapter: '线性表',
    type: 'open',
    difficulty: 'medium',
    stem: '给定一条带头结点的非循环单链表，头指针 head 指向已存在的头结点，数据结点的 data 为 int，尾结点的 next 为 NULL。请用 C 写出结点结构和就地逆置函数：保留头结点及所有数据结点，不新建或释放结点，只修改链接。说明空表、单结点表的处理，给出时间与辅助空间复杂度。',
    answer: `采用三个指针逐个反转链接，完整 C 实现见下方参考代码。
1. 令 prev=NULL，curr=head->next；prev 指向已逆置部分的首结点，curr 指向尚未处理部分的首结点，头结点不参与逆置。
2. 当 curr 非空时，先用 next 保存 curr->next，再令 curr->next=prev，随后令 prev=curr、curr=next。这样每轮恰好处理一个原数据结点，不丢失未处理链。
3. 循环结束时 curr=NULL，prev 为原尾结点，也就是新的首结点；令 head->next=prev。原首结点在第一轮被置为 next=NULL，成为新的尾结点。
4. 空表时 head->next=NULL，循环执行零次，最后仍为 NULL。单结点表只执行一轮，顺序不变且尾链接为 NULL。代码还对 head=NULL 作防御性返回，但题设的空表是头结点存在而无数据结点。
5. n 个数据结点各访问一次，时间复杂度 O(n)，空表只需 O(1) 时间；只使用固定数量的指针，辅助空间复杂度 O(1)，没有递归调用栈。`,
    scoringPoints: [
      '给出含 int data 和 next 指针的结点结构，函数接收头指针且不替换或逆置头结点。',
      '将 prev 初始化为 NULL、curr 初始化为 head->next，建立已逆置链与未处理链。',
      '修改 curr->next 前先保存原后继 next，保证未处理结点不会丢失。',
      '每轮执行 curr->next=prev，再推进 prev 与 curr，原首结点最终成为 next=NULL 的尾结点。',
      '循环结束将 head->next 设为 prev，正确说明空表零次迭代、单结点表一次迭代。',
      '给出时间 O(n)、辅助空间 O(1)，且无新建结点、释放结点或递归。',
    ],
    analysis: '步骤提示：先保存后继，再反转当前链接，最后推进两个工作指针。可手算 head→a→b→c→NULL，三轮后分别得到 a→NULL、b→a→NULL、c→b→a→NULL，再把 head 接到 c。易错点：先改 next 再沿 next 前进会丢失原链；prev 若不初始化为 NULL，旧首结点可能无法正确终止；忘记更新 head->next 会无法从头结点访问全部结点；递归逆置虽可行，但调用栈为 O(n)，不满足本题空间要求。空表、单结点表和连续逆置两次恢复原链都应能正确处理。',
    codeAnswer: {
      language: 'c',
      content: `#include <stddef.h>

typedef struct LNode {
    int data;
    struct LNode *next;
} LNode, *LinkList;

void reverseList(LinkList head) {
    if (head == NULL) {
        return;
    }

    LNode *prev = NULL;
    LNode *curr = head->next;
    while (curr != NULL) {
        LNode *next = curr->next;
        curr->next = prev;
        prev = curr;
        curr = next;
    }
    head->next = prev;
}`,
    },
    relatedKnowledgeIds: ['ds-sequential-vs-singly-linked-list'],
  },
]

export default questions
