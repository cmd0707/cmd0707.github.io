import type { KnowledgePoint } from './types';

export const cnKnowledge: KnowledgePoint[] = [
  {
    id: 'cn-layered-architecture',
    subject: 'cn',
    chapter: '体系结构',
    title: 'OSI 与 TCP/IP 分层、封装和设备',
    shortTitle: '网络分层与封装',
    summary: '分层用服务接口隔离实现，用协议约定对等实体如何通信。',
    keyPoints: [
      '从下往上对照 OSI 七层、TCP/IP 四层与教学五层。',
      '按封装顺序识别比特、帧、IP 数据报、TCP 段和 UDP 用户数据报。',
      '用转发所依据的字段区分集线器、交换机和路由器。',
    ],
    principles: [
      'OSI 从下往上为物理、数据链路、网络、传输、会话、表示、应用层；TCP/IP 四层为网络接口、网际、传输、应用层。教学五层把网络接口拆成物理层与链路层；TCP/IP 应用层吸收了 OSI 上三层的功能。',
      '发送端把应用报文逐层封装：TCP 段或 UDP 用户数据报 → IP 数据报（分组）→ 链路帧 → 比特流。链路层可加首部和尾部，目的主机按反向顺序解封装。协议是同层规则，服务由下层向上层提供。',
      '中继器/集线器处理信号或比特；二层交换机/网桥按目的 MAC 转发帧；路由器按目的 IP 转发分组并更换链路层封装。物理层负责传输比特，链路层解决单跳传输，网络层负责跨网交付，传输层用端口区分进程。',
    ],
    pitfalls: [
      'TCP/IP 四层和教学五层并不矛盾；不能把 OSI 的会话层、表示层当成 TCP/IP 中独立的两个层。',
      '路由器也实现物理层和链路层；设备通常按其主要转发功能所在的层分类，不是只实现这一层。',
    ],
    difficulty: '基础',
    frequency: 4,
    tags: ['OSI', 'TCP/IP', '封装', '协议数据单元'],
  },
  {
    id: 'cn-performance',
    subject: 'cn',
    chapter: '体系结构',
    title: '吞吐量、四类时延与时延带宽积',
    shortTitle: '网络时延与吞吐量',
    summary: '发送时延取决于帧长度和链路速率，传播时延取决于距离与信号传播速度。',
    keyPoints: [
      '区分链路带宽、实际吞吐量、有效载荷吞吐量。',
      '将总时延拆成处理、排队、发送和传播四项。',
      '计算单程在途比特数，区分单程传播时延和 RTT。',
    ],
    principles: [
      '数据通信中的链路带宽常用 bit/s 表示最大传输速率 R；吞吐量为实测单位时间交付的数据量，受瓶颈速率、协议开销、排队和重传限制。有效载荷吞吐量（goodput）只计成功交付的有用数据。',
      '发送时延 dₜ=L/R，L 为发上链路的比特数；传播时延 dₚ=d/v，d 为链路长度，v 为信号传播速度；另加报文校验、查表等处理时延和等待出队的排队时延。1500 B 经 10 Mb/s、长 2000 km、v=2×10⁸ m/s 的链路，发送 1.2 ms、传播 10 ms。',
      '链路单程时延带宽积 R×dₚ 表示满载时正在链路上传播的比特数。RTT 为一次往返的实际时间，可包含两程的传输、传播、处理和排队；若瓶颈为 100 Mb/s、RTT 为 20 ms，要持续填满连接约需允许 2 Mbit（250 kB）在途。',
    ],
    pitfalls: [
      '别把 B 当 bit，也别把 Mb/s 当 MB/s；信道频带宽度用 Hz，链路速率用 bit/s。',
      '首比特到达与末比特到达相差一个发送时延；题目未说明其他时延可忽略时，不要直接令 RTT=2dₚ。',
    ],
    difficulty: '基础',
    frequency: 5,
    tags: ['吞吐量', '发送时延', '传播时延', 'RTT', '时延带宽积'],
  },
  {
    id: 'cn-nyquist-shannon',
    subject: 'cn',
    chapter: '物理层',
    title: '奈氏准则、香农定理与码元速率',
    shortTitle: '奈氏与香农上限',
    summary: '奈氏准则考察理想低通信道的码元速率，香农定理给出含噪信道容量。',
    keyPoints: [
      '由码元速率与可区分状态数求比特率。',
      '把 dB 表示的信噪比换成线性功率比。',
      '题目同时给出两类约束时，分别求上界再比较。',
    ],
    principles: [
      '理想无噪声低通信道的带宽为 B Hz 时，奈氏准则给出最高码元速率 2B Baud；若每个码元有 M 种可区分状态，按等长比特映射且 M 为 2 的幂，最高比特率为 2B·log₂M bit/s。',
      '对带宽 B、信号与噪声功率比 S/N 的带限加性白高斯噪声信道，香农容量 C=B·log₂(1+S/N) bit/s；信噪比若写成 x dB，代入 S/N=10^(x/10)。',
      '例：B=3 kHz、M=4、信噪比 30 dB。按题设低通模型，奈氏上限为 12 kb/s；线性信噪比为 1000，香农上限约 29.9 kb/s，所以两种限制下比特率不能超过 12 kb/s，不代表实际一定能达到。',
    ],
    pitfalls: [
      'Baud 衡量每秒码元数，不总等于 bit/s；2B 的码元上限是理想低通条件，不能套到任意调制带宽模型。',
      '不能把 30 dB 直接代成 30，也不能靠无限增加码元状态数突破含噪信道的容量。',
    ],
    difficulty: '基础',
    frequency: 5,
    tags: ['奈氏准则', '香农定理', '码元', '信噪比'],
  },
  {
    id: 'cn-line-coding-modulation',
    subject: 'cn',
    chapter: '物理层',
    title: '基带编码与 ASK、FSK、PSK、QAM 调制',
    shortTitle: '编码与调制判读',
    summary: '基带编码通过电平和跳变表示比特，带通调制通过改变载波参数表示码元。',
    keyPoints: [
      '按题定约定绘制 NRZ、曼彻斯特与差分曼彻斯特波形。',
      '识别码元中点跳变的同步功能与差分编码的判读依据。',
      '比较 ASK、FSK、PSK 和 QAM 改变的载波参数。',
    ],
    principles: [
      '以极性 NRZ-L 为例，用高、低电平表示不同的位，位内不归零，连续同码可能无跳变。曼彻斯特每位中点必跳变，跳变方向表示比特；例如题定高→低为 0 时，低→高为 1。',
      '差分曼彻斯特每位中点也必跳变，用位开始处是否跳变编码；常见约定是开头有跳变表示 0、无跳变表示 1，绘制时从给定初始电平逐位延续。两种曼彻斯特编码都能借中点跳变提取时钟。',
      'ASK 改变载波振幅，FSK 改变频率，PSK 改变相位；QAM 用同相和正交分量表示星座点，可表现为振幅与相位联合变化。16-QAM 以 2400 Baud 发送且不计编码开销时，原始比特率为 2400×log₂16=9600 bit/s。',
    ],
    pitfalls: [
      '曼彻斯特的 0/1 方向约定不唯一；差分曼彻斯特不能凭位中点跳变的方向判定比特。',
      '每个曼彻斯特比特包含两个半位信号区间，不等于每位恰有两次跳变；不要把频带调制名称当作基带编码。',
    ],
    difficulty: '进阶',
    frequency: 4,
    tags: ['NRZ', '曼彻斯特', 'ASK', 'FSK', 'PSK', 'QAM'],
  },
  {
    id: 'cn-switching-delay',
    subject: 'cn',
    chapter: '物理层',
    title: '电路、报文与分组交换的传输时延',
    shortTitle: '交换方式与时延',
    summary: '电路交换先建通路，报文和分组交换都可存储转发，但分组可利用流水传输。',
    keyPoints: [
      '比较是否先建连接、是否独占预留资源以及转发所用的单位。',
      '根据链路数与流水重叠求末比特到达时刻。',
      '识别分组首部、非等长末包和不等速链路对简式的影响。',
    ],
    principles: [
      '设 H 段链路速率都为 R bit/s，每段传播 d 秒，忽略排队与处理。电路交换在给定建路时间 T₀ 后发送 L 比特，末比特到达时间 T₀+L/R+Hd；报文交换须逐跳收全 L 比特再发，耗时 H(L/R+d)。',
      '分为 K 个等长分组，每个上线长度 P 比特（包含首部），逐跳存储转发：首包用 H·P/R+Hd，后续每 P/R 到达一包，合计 (H+K−1)P/R+Hd。若链路不等速但分组等长且无其他等待，首包按各跳求和，流水间隔取最慢链路的发送时延。',
      '例：三段 2 Mb/s 链路、每段传播 1 ms、报文 6000 B；电路建立 10 ms，电路交换用 37 ms；报文交换用 75 ms；分为六个 1000 B 包且忽略首部时，分组交换用 35 ms。',
    ],
    pitfalls: [
      'H 是链路段数而非中间交换机数；建电路后不需要每跳收全报文才继续传输。',
      '分组既有流水收益也有首部代价；末包长度不同或存在交叉流量时，应逐跳列出开始发送和完成时刻。',
    ],
    difficulty: '进阶',
    frequency: 5,
    tags: ['电路交换', '报文交换', '分组交换', '存储转发'],
  },
  {
    id: 'cn-multiplexing',
    subject: 'cn',
    chapter: '物理层',
    title: 'FDM、TDM、STDM、WDM 与 CDM 正交计算',
    shortTitle: '复用与正交码片',
    summary: '不同复用方式在频带、时隙、波长或正交码上区分共享介质的用户。',
    keyPoints: [
      '比较频分、固定时分、统计时分和波分复用的资源分配。',
      '由支路速率、时隙数或保护频带估算总带宽。',
      '用归一化内积从叠加的码片序列恢复某站所发的位。',
    ],
    principles: [
      'FDM 同时分配不同频带，计算总带宽时按题设加保护带；WDM 在光纤中用不同波长并行承载。同步 TDM 周期性分配固定时隙，空闲站也占槽；统计时分 STDM 按活跃流动态分配，需要标识和缓冲，仍可能排队。',
      '例：4 路各连续 64 kb/s，每个同步 TDM 帧给各路 8 bit，帧频为 8000 帧/s；若每帧额外 1 bit 帧同步开销，输出为 (4×8+1)×8000=264 kb/s。',
      'CDM 的码片常用 ±1。长度为 n 的正交码 cᵢ 满足 cᵢ·cⱼ=0（i≠j）且 cᵢ·cᵢ=n；1 发 +cᵢ、0 发 −cᵢ、不发为零。同步叠加信号 S 与 cᵢ 做内积后除 n，可得到 +1、−1 或 0。例：A=(1,−1,1,−1)，B=(1,1,−1,−1)，S=(0,2,−2,0)，解出 A 发 0、B 发 1。',
    ],
    pitfalls: [
      'STDM 这里是统计时分，不是同步 TDM；统计复用可节省空闲时隙，但不能保证所有支路同时满速时都没有排队。',
      'CDM 叠加是带符号相加，不是异或；内积结果 0 代表该站未发送，不是发送数据位 0。',
    ],
    difficulty: '进阶',
    frequency: 4,
    tags: ['FDM', 'TDM', 'STDM', 'WDM', 'CDM', '码分复用'],
  },
  {
    id: 'cn-framing',
    subject: 'cn',
    chapter: '数据链路层',
    title: '组帧、帧定界与透明传输',
    shortTitle: '组帧与透明传输',
    summary: '组帧为连续的数据流识别边界，透明传输让载荷可包含与定界符相同的内容。',
    keyPoints: [
      '区分字符计数、字节填充、比特填充和违规编码。',
      '给定载荷时列出发送端填充与接收端去填充步骤。',
      '判断计数出错、结束标志和物理编码限制对定界的影响。',
    ],
    principles: [
      '字符计数用帧首部的长度字段确定下一边界；长度是否包含自身按协议规定，若长度字段出错，后续可能失去同步。字节填充用标志字节定界，数据中的标志字节和转义字节都按约定转义。',
      '以 HDLC 式比特填充为例，标志为 01111110；发送端在标志之间的数据流中每见连续 5 个 1 就插 0，接收端在帧内逆向删除该 0。原串 01111110 作数据时变为 011111010，因而不会与边界混淆。',
      '违规编码把某些不会作为正常数据出现的物理信号组合保留作边界，只适用于有可用保留组合的编码；该法不靠修改载荷中的普通字节来定界。',
    ],
    pitfalls: [
      '比特填充不改外层标志本身；若数据的第六位本来就是 0，仍需插入一个 0，接收时只删除插入的那个。',
      '字节填充不能只转义标志而不处理转义符本身；定界也不等于检验差错或保证可靠传输。',
    ],
    difficulty: '基础',
    frequency: 4,
    tags: ['组帧', 'HDLC', '字节填充', '比特填充'],
  },
  {
    id: 'cn-error-control',
    subject: 'cn',
    chapter: '数据链路层',
    title: '奇偶校验、CRC 模 2 除法与海明码纠错',
    shortTitle: 'CRC 与海明码',
    summary: '普通奇偶校验与 CRC 用来检错；海明校验组用综合征定位单个错误位。',
    keyPoints: [
      '用生成多项式的次数求 CRC 位数，并用异或做长除。',
      '按 2ʳ≥m+r+1 选普通海明码校验位数。',
      '用综合征定位单错，区分普通海明码与扩展 SECDED。',
    ],
    principles: [
      '单奇偶位能发现任意奇数个位翻转，检测不到偶数个位翻转。CRC 生成多项式 G 的次数为 r 时，在原数据末尾补 r 个零，用 G 做模 2 除法，异或代替减法且无借位；用补足 r 位的余数替换这 r 个零。例：1101011011 除法用 G=10011，余数为 1110，发送 11010110111110。',
      '接收端用同一 G 除收到的整串，余数非零则出错；非零错误模式若恰为 G 的倍数则漏检。常数项为 1 的 r 次生成多项式可检出长度不超过 r 的所有突发错误。链路可按协议丢弃坏帧；是否重传由可靠机制决定。',
      '普通海明码用 m 个信息位与 r 个校验位：2ʳ≥m+r+1，覆盖无错和每个单错位置。位置从 1 计，2 的幂放校验位，位置编号的第 j 个二进制位为 1 就归入相应校验组；偶校验时，失败组的权值和就是出错位号。例：数据 1011 放在位置 3、5、6、7，码字 0110011；第 6 位翻转使综合征为 110₂=6。',
    ],
    pitfalls: [
      'CRC 余数为零仅表示未检出，不保证无错；余数不足 r 位必须补前导零。',
      '普通海明码用单错规则解码时可能误纠双错；增加一个总奇偶位的扩展海明码才可区分单错并检测双错（SECDED）。',
    ],
    difficulty: '较难',
    frequency: 5,
    tags: ['CRC', '模2除', '海明码', '奇偶校验', 'SECDED'],
  },
  {
    id: 'cn-gbn',
    subject: 'cn',
    chapter: '数据链路层',
    title: '停等、Go-Back-N 与选择重传（SR）',
    shortTitle: '停等、GBN 与 SR',
    summary: 'ARQ 通过编号、确认与超时重传恢复丢帧；三种协议的窗口和重传范围不同。',
    keyPoints: [
      '比较停等、GBN、SR 的缓存、确认和重传方式。',
      '由 m 位序号计算 GBN 与等窗 SR 的窗口上限。',
      '根据发送时延、传播时延和窗口求无差错信道利用率。',
    ],
    principles: [
      '停等的发送、接收窗口都为 1，交替用 0/1 编号。发送一帧后等 ACK，超时重传同序号；若只是 ACK 丢失，接收端丢弃重复帧、不再次交付，但应重新确认。',
      'm 位循环序号有 M=2ᵐ 个取值。GBN 的 Wᵣ=1，1≤Wₛ≤M−1；丢弃失序帧，ACK(k) 累计确认到 k，最早未确认帧超时则重传全部已发未确认帧。SR 缓存窗口内失序帧、逐帧确认，超时只补对应帧；窗口须满足 Wₛ+Wᵣ≤M，经典等窗 SR 取 Wₛ=Wᵣ≤M/2，以免新接收窗口与旧重传帧混淆。',
      '设 t_f=L/R 为数据帧发送时延、t_p 为单程传播、t_a 为 ACK 发送时延。无差错、全双工、ACK 不排队且忽略处理时，发送端利用率 U=min(1, Wₛ·t_f/(t_f+2t_p+t_a))，停等代 Wₛ=1。若 t_f=1 ms、t_p=4 ms、ACK 忽略且 m=3，停等、最大窗 GBN 和最大等窗 SR 的 U 分别为 1/9、7/9 和 4/9。',
    ],
    pitfalls: [
      '这组利用率不计差错；有丢帧时，SR 可避免 GBN 回退造成的部分重传，不能靠无差错上界判断实际优劣。',
      '本例 ACK(k) 指确认到 k，TCP 的确认号指下一个期望字节；循环号回绕时应相对当前窗口判断，不能直接按整数比较大小。',
    ],
    difficulty: '进阶',
    frequency: 5,
    tags: ['停等', 'GBN', 'SR', 'ARQ', '滑动窗口'],
    code: {
      language: '伪代码',
      content: `GBN 发送端以逻辑序号计数；循环序号空间 M=2^m:
    base = 0; next = 0; 1 <= W <= M - 1
    有新帧且 next < base + W:
        发送 frame[next]，序号为 next mod M
        if base == next: 启动定时器
        next += 1

    收到有效 ACK(ack):
        delta = (ack - (base mod M) + M) mod M
        if delta < next - base:
            base += delta + 1
            if base == next: 停止定时器
            else: 重启定时器

    最早未确认帧超时:
        for i 从 base 到 next - 1:
            重传 frame[i]，序号为 i mod M
        重启定时器

GBN 接收端 expected = 0:
    收到无差错帧 f:
        if f.seq == expected:
            交付 f
            expected = (expected + 1) mod M
        else:
            丢弃 f
        发送 ACK((expected - 1 + M) mod M)`,
      recallRanges: [[4, 6], [9, 13], [16, 18], [22, 27]],
    },
  },
  {
    id: 'cn-carrier-sense',
    subject: 'cn',
    chapter: '数据链路层',
    title: 'CSMA/CD 冲突检测与 CSMA/CA 冲突避免',
    shortTitle: 'CSMA/CD 与 CA',
    summary: '共享半双工以太网边发边检测冲突，Wi-Fi 竞争接入依靠侦听、退避与确认。',
    keyPoints: [
      '由最远单程传播时延和速率求最小帧长。',
      '按冲突次数计算截断二进制指数退避的随机范围。',
      '写出 DCF 中 DIFS、随机退避、RTS/CTS、DATA、ACK 的先后关系。',
    ],
    principles: [
      'CSMA/CD 先侦听，空闲才发，发送期间仍检测冲突；检测到后发干扰信号并停止本帧。若最远单程传播时延为 τ、速率为 R，则发送时长至少为 2τ，最小帧长 L_min≥2τR bit；经典 10 Mb/s 以太网的争用时隙 51.2 μs 对应 512 bit，即 64 B。',
      '经典以太网第 n 次冲突后取 k=min(n,10)，从 0 到 2ᵏ−1 等概率取整数 r，按 r 个争用时隙退避后再竞争；第 16 次冲突放弃该帧。例：第 3 次冲突且时隙 51.2 μs，随机等待为 0～358.4 μs 的整时隙倍数。',
      '802.11 DCF 结合物理侦听与 NAV 虚拟侦听。需要退避时，介质空闲 DIFS 后按空闲时隙倒计时，忙则冻结，重新空闲足够时间再继续；计时归零后发送。可选 RTS/CTS 流程为 RTS → SIFS → CTS → SIFS → DATA → SIFS → ACK，未用 RTS/CTS 时常见 DATA 后隔 SIFS 确认单播。SIFS 比 DIFS 短，使即时响应优先。',
      '能听到 RTS 或 CTS 的站可根据 Duration 更新 NAV，在预约期内不争用。隐藏站虽然听不到发送方的 RTS，但若听到接收方的 CTS，仍能暂缓发送；未收到预期 CTS 或 ACK 时按重试机制退避，不代表已检测到碰撞。',
    ],
    pitfalls: [
      '最小帧长是为了还在发送时能检测最迟返回的碰撞；应使用往返而不是单程传播时延。全双工交换式以太网不运行 CSMA/CD。',
      'RTS/CTS 并非每帧强制，也不能消除所有冲突；SIFS 用于立即响应，不是在竞争退避时替代 DIFS。',
    ],
    difficulty: '较难',
    frequency: 5,
    tags: ['CSMA/CD', 'CSMA/CA', '退避', 'RTS/CTS', 'DIFS', 'SIFS', 'NAV'],
  },
  {
    id: 'cn-ethernet-switch-vlan',
    subject: 'cn',
    chapter: '数据链路层',
    title: '以太网帧、交换机自学习与 VLAN',
    shortTitle: '以太网、交换与 VLAN',
    summary: '交换机由源 MAC 学习入端口，并在所属 VLAN 内按目的 MAC 决定转发。',
    keyPoints: [
      '写出以太网帧主要字段的顺序、字节数和 FCS 的范围。',
      '跟踪 MAC 表学习、老化、泛洪和同口过滤。',
      '理解 802.1Q 标签、接入口和干道口的作用。',
    ],
    principles: [
      '常见无标签 Ethernet II 帧为目的 MAC 6 B、源 MAC 6 B、类型 2 B、数据与填充 46～1500 B、FCS 4 B，共 64～1518 B；IEEE 802.3 也可在对应字段写长度。FCS 是从目的 MAC 到数据/填充末尾的 CRC；线上另有前导码 7 B、SFD 1 B，帧间间隔也另计。',
      '收到帧先用源 MAC 更新（VLAN，MAC）→入端口及老化计时；已知目的单播只向对应端口转发，若仍是入端口就过滤；未知单播和广播在 VLAN 内向除入端口外的转发端口泛洪。例如空表收到 A@1→B，就学 A@1 并泛洪；再收 B@2→A，学 B@2，只向 1 转发。',
      '802.1Q 标签为 4 B，插在源 MAC 与原 Length/Type 之间：TPID 常为 0x8100，TCI 中 PCP 3 位、DEI 1 位、VID 12 位。接入口通常把无标签终端帧归入本口 VLAN，干道口可承载多个 VLAN（常以标签区分）；常规单标签最大帧为 1522 B，跨 VLAN 通信需三层转发。',
    ],
    pitfalls: [
      '交换机按源地址学习、按目的地址查表；未知单播是泛洪，不是把目的 MAC 改为广播地址。',
      '64 B 的最小无标签帧不包含前导码、SFD 或帧间间隔；VLAN 隔离的是二层广播域，不能把它等同于冲突域。',
    ],
    difficulty: '进阶',
    frequency: 5,
    tags: ['Ethernet', '交换机', 'MAC 转发表', '802.1Q', 'VLAN'],
  },
  {
    id: 'cn-wifi-addresses',
    subject: 'cn',
    chapter: '数据链路层',
    title: 'IEEE 802.11 无线局域网数据帧地址',
    shortTitle: '802.11 帧地址',
    summary: 'Wi-Fi 数据帧区分当前无线一跳的收发地址与原始源、最终目的 MAC。',
    keyPoints: [
      '按 Frame Control 的 To DS、From DS 判断帧的方向。',
      '对照四种组合填写 Address 1～4。',
      '跟踪同一基础设施网络中，经 AP 转发时地址角色的变化。',
    ],
    principles: [
      '基本数据帧首部含 Frame Control、Duration/ID、三个地址字段及 Sequence Control，按帧类型可多一个 Address 4 等字段。RA/TA 是该无线一跳的接收/发送 MAC，DA/SA 是该帧所承载数据的目的/源 MAC，BSSID 标识基本服务集。',
      '按（To DS，From DS）查表：00 时 Addr1=DA/RA、Addr2=SA/TA、Addr3=BSSID；10（站→AP）时为 BSSID/RA、SA/TA、DA；01（AP→站）时为 DA/RA、BSSID/TA、SA；11（如无线分布链路）时为 RA、TA、DA、SA。前三种没有 Addr4。',
      '例：同一基础设施 BSS 内 A 通过 AP 给 B 发帧，A→AP 的前三个地址为（AP，A，B），AP→B 则为（B，AP，A）；SA、DA 角色不变，但因为换了一跳，TA、RA 随之改变。',
    ],
    pitfalls: [
      '不能把 Address 1/2 一律解释为最终目的/原始源地址，也不能把 Address 3 一律解释为 BSSID。',
      '这张表针对普通数据帧；RTS、CTS、ACK 等控制帧有各自的字段布局，不套四地址表。',
    ],
    difficulty: '进阶',
    frequency: 4,
    tags: ['IEEE 802.11', 'To DS', 'From DS', 'BSSID', '无线局域网'],
  },
  {
    id: 'cn-ipv4-header-fragmentation',
    subject: 'cn',
    chapter: '网络层',
    title: 'IPv4 首部、MTU 与分片计算',
    shortTitle: 'IPv4 首部与分片',
    summary: 'IPv4 的总长度包含首部，片偏移按原始载荷的位置计算，最后由目的主机重组。',
    keyPoints: [
      '读出 IHL、总长度、标识、标志位、片偏移、TTL 和协议字段。',
      '由 MTU 求每片载荷、总长度、MF 与 8 B 单位的偏移。',
      '遇 DF 或二次分片时，正确判断转发结果及标志继承。',
    ],
    principles: [
      'Version、IHL 各 4 位，IHL 以 4 B 为单位（5～15，即首部 20～60 B）；紧随的 1 B 为 DSCP/ECN，总长度 16 位计整个数据报的字节数。标识 16 位，标志 3 位（保留、DF、MF），片偏移 13 位；TTL 和协议号各 8 位（ICMP=1、TCP=6、UDP=17），首部校验和 16 位仅覆盖首部，源/目的地址各 32 位。',
      'MTU 是链路可承载的最大 IP 包长度，不含链路帧首尾。IPv4 需要分片且 DF=0 时，各片都带 IPv4 首部，同一原报文各片用相同标识；若各片首部长度 H B 固定，非末片最大载荷为 8⌊(MTU−H)/8⌋ B。片偏移=片载荷起点在原始载荷中的字节位置÷8，MF=1 表示原始载荷后面还有片。',
      '例：总长 4000 B，首部 20 B、DF=0，MTU 1500 B；载荷 3980 B，按 1480、1480、1020 B 切分。（总长，片偏移，MF）依次为（1500，0，1）、（1500，185，1）、（1040，370，0）。若第二片再遇 MTU 620 B，载荷按 600、600、280 B 切，偏移为 185、260、335，三个子片 MF 均为 1。',
      '二次分片的新偏移=原片偏移+子片相对该片载荷的字节起点÷8；非末子片置 MF=1，末子片继承原片 MF。目的主机按源、目的、协议、标识等归组后重组。若超过出接口 MTU 但 DF=1，路由器不能分片，丢弃并按条件返回 ICMP 目的不可达（类型 3、代码 4：需要分片）。',
    ],
    pitfalls: [
      '末片可不是 8 B 倍数；必须对齐的是各分片的起点及 MF=1 的片载荷长度。片偏移不是本片编号，也不含 IPv4 首部。',
      '中途路由器通常不为转发重组；有 IP 选项时不同片的首部可能不等长，不能一律按 20 B 计算。',
    ],
    difficulty: '较难',
    frequency: 5,
    tags: ['IPv4', 'IHL', 'MTU', '分片', 'DF', 'MF', '片偏移'],
  },
  {
    id: 'cn-ip',
    subject: 'cn',
    chapter: '网络层',
    title: 'IPv4 子网划分、CIDR 与最长前缀匹配',
    shortTitle: 'CIDR 子网与路由',
    summary: '前缀长度决定地址块大小，路由转发优先选择匹配目的地址的最具体前缀。',
    keyPoints: [
      '计算子网掩码、地址块、网络地址、广播地址和普通主机范围。',
      '用二进制共同前缀判断连续地址块能否无额外覆盖地聚合。',
      '在重叠表项及默认路由中找最长匹配。',
    ],
    principles: [
      'IPv4 的 /p 掩码为前 p 位 1、余位 0，网络地址=IP AND 掩码，顶端地址=网络地址 OR 掩码的 32 位反码。地址数为 2^(32−p)，普通子网去掉网络和广播地址后可分配 2^(32−p)−2。把 192.168.1.0/24 划成 /26，会得到 .0、.64、.128、.192 四块，每块 64 地址；第一块主机范围 .1～.62、广播 .63。',
      '精确聚合要求合并后的块对齐且无空洞。等长块合并时，块数必须为 2 的幂、连续且首块按聚合后的长度对齐；例如 192.168.1.64/27（.64～.95）与 .96/27（.96～.127）可合成 .64/26。仅找到公共前缀可能扩大覆盖范围，能否发布近似汇总还要看实际可达性。',
      '选路时若目的地址与表项网络号的前 p 位相同即匹配，选 p 最大的项。例：同表有 /0、192.168.1.0/24、192.168.1.64/26，目的 .70 命中 /26；若还存在 192.168.1.70/32 则改走 /32。',
    ],
    pitfalls: [
      '点到点链路的 /31 可用两端地址；/32 只描述一个地址，不能机械套普通主机数减 2。',
      '相邻不保证可聚合，例如 .32/27 和 .64/27 跨越 /26 边界；最长前缀也不是比较下一跳大小或度量，不被默认路由抢先覆盖。',
    ],
    difficulty: '进阶',
    frequency: 5,
    tags: ['IPv4', '子网划分', 'CIDR', '路由聚合', '最长前缀匹配'],
    code: {
      language: '伪代码',
      content: `最长前缀匹配(destination, routes):
    best = 无路由
    bestLength = -1
    for route in routes:
        p = route.prefixLength
        mask = p == 0 ? 0 : 32位全1左移(32 - p)，保留低32位
        if (destination AND mask) == (route.network AND mask):
            if p > bestLength:
                best = route
                bestLength = p
    if best 为无路由:
        return 不可达
    return (best.outInterface, best.nextHop)`,
      recallRanges: [[5, 10], [11, 13]],
    },
  },
  {
    id: 'cn-arp-dhcp',
    subject: 'cn',
    chapter: '网络层',
    title: 'ARP 地址解析与 DHCP 租约配置',
    shortTitle: 'ARP 与 DHCP 流程',
    summary: 'ARP 解析本地链路下一跳的 MAC；DHCP 为主机分配 IP、前缀及其他启动配置。',
    keyPoints: [
      '由目的 IP 判断应该查询目标主机还是网关的 MAC。',
      '识别 ARP 请求和应答的操作码及收发地址字段。',
      '按发现、提供、请求、确认顺序跟踪 DHCP 初次租约。',
    ],
    principles: [
      'ARP 在以太网上直接由链路帧承载（EtherType 0x0806）。报文字段包括硬件/协议类型、地址长度、操作码（1 请求、2 应答）、发送与目标的 MAC 和 IP。缓存未命中时，本链路广播“谁拥有此 IP”，目标通常单播回复其 MAC，查询方把映射加入有老化时间的缓存。',
      'IPv4 主机查路由后，对直连目的查目的 IP 的 MAC；对非直连目的查选定下一跳（常为默认网关）的 MAC。发往远端的帧可以用网关 MAC，但帧内 IP 数据报的目的仍是远端 IP。',
      'DHCPv4 客户端用 UDP 68、服务器用 UDP 67。初次获取常为 Discover（IP 0.0.0.0→255.255.255.255，广播）→ Offer（候选地址和选项）→ Request（初次选择时常广播，指明所选服务器及地址）→ ACK（确认租约和配置）。xid 对应事务，yiaddr 可携服务器提供的地址，选项可给子网掩码、默认网关、DNS 和租期。跨网段可由 DHCP 中继转发，续租流程不必重新广播全套 DORA。',
    ],
    pitfalls: [
      'ARP 查询不跨路由器广播；ARP 查的是给定本链路 IPv4 地址的 MAC，不负责从域名得到 IP。',
      'Offer 不是客户端已获最终租约的凭据；不能把所有 DHCP 报文都写成广播，更不能与传送 ICMP 的 IP 协议号混用。',
    ],
    difficulty: '进阶',
    frequency: 5,
    tags: ['ARP', 'DHCP', 'DORA', 'MAC', '默认网关'],
  },
  {
    id: 'cn-forwarding-icmp',
    subject: 'cn',
    chapter: '网络层',
    title: '路由器逐跳转发与 ICMP 差错报告',
    shortTitle: '路由转发与 ICMP',
    summary: '转发平面按目的前缀逐跳查表，ICMP 为部分异常提供反馈而不保证交付。',
    keyPoints: [
      '跟踪本地交付、转发表查找、TTL、下一跳和链路重新封装。',
      '区分路由选择维护路由与转发平面查 FIB 的职责。',
      '识别 ICMP 类型和代码，解释 ping 与 traceroute 的回包。',
    ],
    principles: [
      '路由器去掉入链路帧封装并检查 IPv4 首部。不是本机目的时，按目的 IP 在转发表 FIB 中最长前缀匹配，得到出接口与下一跳；直连路由的下一跳就是目的 IP，否则为路由项指定的网关。每转发一跳至少将 TTL 减 1 并更新 IPv4 首部校验和；满足 MTU 后解析下一跳链路地址并重新成帧。正常逐跳转发不会改目的 IP。',
      '控制平面根据直连、静态配置或路由协议选路，选出的信息安装到 FIB 供数据平面高速查找。软件可用前缀树记录搜索路径上最后一个匹配项，硬件也可用 TCAM 并行匹配后按前缀优先级取项。',
      'ICMPv4 由 IP 直接承载（协议号 1），首部含类型、代码和校验和；差错报文携原 IP 首部及开头数据以标识原报文。无路由或需分片可报告目的不可达（类型 3）；TTL 耗尽通常报告超时（11，代码 0）。ping 常用回显请求 8、应答 0；traceroute 递增探测报文的 TTL，靠各跳的超时反馈识别路径。',
    ],
    pitfalls: [
      '选出的下一跳与 IP 目的地址不同，正常改变的是逐跳的链路首部；以太网出帧的源 MAC 是出接口地址。',
      'ICMP 不是可靠性确认；不对 ICMP 差错再报 ICMP 差错，通常也不对广播/组播或非首片产生 ICMPv4 差错。未收到 ping 回包并不单独证明主机宕机。',
    ],
    difficulty: '进阶',
    frequency: 5,
    tags: ['FIB', 'TTL', 'ICMP', 'ping', 'traceroute', '路由器'],
  },
  {
    id: 'cn-nat',
    subject: 'cn',
    chapter: '网络层',
    title: 'NAT、NAPT 与地址端口映射',
    shortTitle: 'NAT 地址端口转换',
    summary: 'NAT 改写跨边界的地址，NAPT 进一步借传输层端口区分共用公网地址的连接。',
    keyPoints: [
      '区分基本 NAT 的地址映射与常见 NAPT 的地址端口映射。',
      '给定转换表，写出出站包和回包被改写的字段。',
      '说明校验和更新、入站映射和端到端连接的限制。',
    ],
    principles: [
      '基本 NAT 转换 IP 地址；NAPT（PAT）还可修改 TCP/UDP 端口并保存映射状态。出站常改源 IP 和源端口；符合映射的回包改目的 IP 和目的端口，再送回对应内网主机。查找至少区分传输层协议，实际映射/过滤还可能看远端地址和端口。',
      '例：10.0.0.2:5000 和 10.0.0.3:5000 同时经一台 NAPT 向同一服务器建立 TCP 连接，分别映射为 203.0.113.9:40001 和 :40002。服务器发往公网 :40002 的对应回包，目的恢复为 10.0.0.3:5000；服务器一端的地址和端口在此例不改。',
      '地址变化需更新 IPv4 首部校验和；TCP 和启用校验的 UDP 还要考虑伪首部地址与端口变化。表项有生命周期；无已有映射的外部新连接，通常需预先配置静态映射或端口转发。',
    ],
    pitfalls: [
      '不能只凭内网源端口区分连接：不同主机、甚至 TCP 与 UDP 都可使用相同端口值。',
      'NAT 不是加密或访问控制策略本身，也不能让对端自动知道内部地址；协议在应用载荷中嵌入地址时，改首部也可能不够。',
    ],
    difficulty: '进阶',
    frequency: 4,
    tags: ['NAT', 'NAPT', 'PAT', '地址转换', '端口映射'],
  },
  {
    id: 'cn-ipv6',
    subject: 'cn',
    chapter: '网络层',
    title: 'IPv6 首部、地址与 IPv4 过渡',
    shortTitle: 'IPv6 首部与过渡',
    summary: 'IPv6 用 128 位地址和固定基本首部，依靠扩展首部承载可选功能。',
    keyPoints: [
      '按规则压缩 IPv6 地址并区分单播、组播和任播。',
      '比较 IPv4 与 IPv6 的长度、校验和、分片和邻居发现。',
      '区分双栈、隧道和 NAT64/DNS64 的互通对象。',
    ],
    principles: [
      'IPv6 地址 128 位，通常写为 8 组十六进制；每组可省前导零，一段连续全零组可用一次 ::。例如 2001:0db8:0000:0000:0000:0000:0000:0010 可写为 2001:db8::10。没有广播，组播地址在 ff00::/8，任播是多个接口共享地址、路由将包送到其中一个（按路由度量）。',
      '基本首部固定 40 B：版本、流量类别、流标签、载荷长度、下一首部、跳数限制和源/目的地址。常规载荷长度不含这 40 B，但包含扩展首部；下一首部字段指下一个扩展首部或上层协议。无基本首部校验和，路由器不分片；需要分片由源端加分片扩展首部，路径过小通常由 ICMPv6 Packet Too Big 通知。NDP 用 ICMPv6 邻居请求与通告等完成邻居解析，不使用 ARP。',
      '双栈同时支持 IPv4/IPv6，通信双方要有可用的共同协议；隧道把一种协议的包封进另一种以跨越中间网络，不改变内层端点；协议转换（如 NAT64，常配合 DNS64）可让只支持 IPv6 的客户端访问 IPv4 服务，DNS64 可从 A 记录合成 AAAA 记录。',
    ],
    pitfalls: [
      '一条地址不能用两次 ::，否则无法确定各自省了多少组；省略前导零不是删掉组尾部的零。',
      'IPv6 “不由路由器分片”不等于完全没有分片；双栈不是封装，隧道也不等于替 IPv4-only 和 IPv6-only 应用翻译协议。',
    ],
    difficulty: '进阶',
    frequency: 4,
    tags: ['IPv6', 'NDP', '双栈', '隧道', 'NAT64', 'DNS64'],
  },
  {
    id: 'cn-routing-protocols',
    subject: 'cn',
    chapter: '网络层',
    title: 'RIP、OSPF 与 BGP 路由选择对比',
    shortTitle: 'RIP、OSPF、BGP',
    summary: 'RIP 交换距离向量，OSPF 同步区域链路状态，BGP 用路径属性在自治系统之间选路。',
    keyPoints: [
      '用距离向量更新跳数，解释 RIP 的坏消息传得慢。',
      '按邻居建立、LSA 泛洪、最短路计算解释 OSPF。',
      '比较 BGP AS_PATH、策略选路和 OSPF/RIP 的度量。',
    ],
    principles: [
      'RIP 是域内距离向量协议。邻居通告到网段的度量 d，本路由器经该邻居的候选度量为 min(16,d+1)，选可用最小值；原下一跳的度量变差也要更新。最大可达度量 15，16 表示不可达。RIPv2 用 UDP 520，周期通告并可触发更新；故障后相邻路由器相互误信可能逐步加到 16，水平分割、毒性逆转等只能缓解。',
      'OSPF 是域内链路状态协议。Hello 发现和维护邻居，相关路由器在区域内泛洪 LSA、同步链路状态数据库（不是周期地互传整张路由表），各自以自己为根运行 Dijkstra、按链路代价和求最短路。OSPF 直接使用 IP 协议号 89。',
      'BGP 是自治系统间的路径向量协议，用 TCP 179（AS 内部也可用 iBGP 传播 BGP 路由）。通告含可达前缀及 AS_PATH、NEXT_HOP 等属性；常规情况下，发现自己的 AS 号已在 AS_PATH 中则拒绝该路由。可根据 LOCAL_PREF 等策略选路，因此最短 AS_PATH 并非唯一标准。',
    ],
    pitfalls: [
      'RIP 的 16 不是可达跳数；不要用 OSPF 的完整链路拓扑模型解释 RIP 的邻居距离更新。',
      'OSPF 的代价不是 RIP 的跳数，BGP 的 AS 路径长度也不等于经过的路由器数；路由协议比较只决定同一前缀的最佳路径，不取代转发时的最长匹配。',
    ],
    difficulty: '较难',
    frequency: 5,
    tags: ['RIP', 'OSPF', 'BGP', '距离向量', '链路状态', 'AS_PATH'],
  },
  {
    id: 'cn-multicast-sdn',
    subject: 'cn',
    chapter: '网络层',
    title: 'IP 组播、IGMP 与 SDN 转发模型',
    shortTitle: 'IP 组播与 SDN',
    summary: '组播在分叉处复制数据，SDN 将逻辑上的控制决策与设备的逐包转发分离。',
    keyPoints: [
      '区分单播、广播、组播，说明组播组地址的含义。',
      '比较 IGMP 成员管理和组播路由树的职责。',
      '解释 SDN 控制平面、数据平面和匹配—动作表。',
    ],
    principles: [
      'IPv4 组播目的地址范围为 224.0.0.0/4，表示组而非单台主机；源地址通常是发送者的单播地址。同一组播数据在共享链路只发一份，组播路由器在树的分叉处按需要复制，以减少多个接收者共享路径上的重复流量。',
      'IGMP 用于 IPv4 主机与本地组播路由器之间：路由器发送查询、主机报告成员关系，离组行为取决于版本；域内建立组播转发树则靠独立的组播路由协议。IPv4 组播映射到以太网时，用 01:00:5E:00:00:00 加入地址低 23 位，故最多 32 个组播 IP 可映射到同一个 MAC。',
      'SDN 把控制逻辑集中到一个逻辑控制器，实际可由多节点协同实现；控制器通过如 OpenFlow 的南向接口设置数据平面的流表。规则可匹配入端口、MAC、IP 或传输端口，按优先级选规则并执行转发、丢弃等动作。',
    ],
    pitfalls: [
      'IGMP 不负责在路由器之间计算组播路径；链路层命中组播 MAC 也不等于一定匹配目标 IP 组。',
      '逻辑集中不等于所有报文都要经过控制器；已装好规则的常见数据流留在数据平面转发。',
    ],
    difficulty: '进阶',
    frequency: 3,
    tags: ['IP 组播', 'IGMP', '组播 MAC', 'SDN', 'OpenFlow'],
  },
  {
    id: 'cn-udp',
    subject: 'cn',
    chapter: '传输层',
    title: 'UDP 首部、伪首部与反码校验和',
    shortTitle: 'UDP 首部与校验',
    summary: 'UDP 保留应用报文边界，以最小首部提供端口复用和可选/必需的完整性校验。',
    keyPoints: [
      '解释无连接、不保证可靠和面向报文的 UDP 特点。',
      '按 8 B 首部计算长度，并辨认 IPv4/IPv6 伪首部。',
      '用 16 位反码和计算或验证校验和，处理奇数长度和零值。',
    ],
    principles: [
      'UDP 不先建连接，不自带重传、排序、流量控制或拥塞控制；应用如有这些需求须自己或用上层协议实现。首部固定 8 B，由源端口、目的端口、长度、校验和各 16 位组成，常规长度包含首部和数据；一条 UDP 用户数据报对应一条应用报文，不合并成 TCP 式字节流。',
      'UDP 校验覆盖伪首部、UDP 首部和数据；计算前将校验字段置 0，按网络字节序划成 16 位字，奇数长度临时补末尾零，高位进位回卷到低 16 位，最后按位取反。验证含校验和的反码和应为 0xFFFF。例：0x1234、0xF234、0x0001 的反码和为 0x046A，校验和为 0xFB95。',
      'IPv4 伪首部共 12 B：源 IP 4 B、目的 IP 4 B、零 1 B、协议 17 的 1 B、UDP 长度 2 B。IPv6 用源/目的地址各 16 B、上层包长度 4 B、零 3 B、下一首部 17 的 1 B；上层长度不含 IPv6 扩展首部。伪首部用于校验计算，不是 UDP 线上额外发送的字段。',
      '如果算出的 UDP 校验和为 0，要在字段中发 0xFFFF；IPv4 字段 0 表示未启用 UDP 校验，IPv6 下 UDP 通常必须校验，不得随意置零（少数专门隧道例外）。临时补零不计入 UDP 长度，也不交给应用。',
    ],
    pitfalls: [
      'IP 首部的 Protocol/Next Header=17 标识 UDP，不是 UDP 端口号；伪首部的地址与端口各司其职。',
      '无连接不代表不会丢包、延迟低不代表可靠；IPv4 的 UDP 校验可关闭不等于 TCP 校验也可随意关闭。',
    ],
    difficulty: '进阶',
    frequency: 4,
    tags: ['UDP', '伪首部', '反码和', '校验和', '端口'],
  },
  {
    id: 'cn-tcp-header',
    subject: 'cn',
    chapter: '传输层',
    title: 'TCP 首部、字节序号与累计确认',
    shortTitle: 'TCP 字段与字节序号',
    summary: 'TCP 把两个方向分别编号，确认号表示本端期望收到的对端下一个字节序号。',
    keyPoints: [
      '辨认端口、Seq、Ack、数据偏移、标志、窗口及选项。',
      '给定数据长度和 SYN/FIN 计算下一个序号。',
      '对乱序与重复段写累计确认，区分端口和连接标识。',
    ],
    principles: [
      '源/目的端口各 16 位、Seq/Ack 各 32 位；数据偏移 4 位，以 4 B 为单位给出首部长度，TCP 首部为 20～60 B。常见标志包括 SYN、ACK、FIN、RST、PSH、URG，窗口、校验和、紧急指针各 16 位；选项和填充可含 MSS、窗口扩大、时间戳、SACK 等。',
      'TCP 面向有序字节流；一段 Seq 是数据首字节序号，Ack（ACK=1 时有效）是对方下一个期望字节，确认所有此前连续收到的字节。SYN、FIN 各耗 1 个序号，纯 ACK 不耗；32 位序号按模 2³² 回绕，用相对序号空间判断先后。',
      '例：已期望 1001，收到 Seq=1001、数据 500 B，累计 Ack=1501；若先收 Seq=2001、100 B 而缺 1501 开始的数据，累计 Ack 仍为 1501（可另带 SACK）。纯 ACK 的 Seq 是该方向当前下一发送号，不等于它确认的 Ack 值。',
      '一条常规 TCP 连接由两端的 IP 和端口（四元组）标识，服务端同一个监听端口可同时服务许多连接。MSS 限定 TCP 数据部分，不含 TCP/IP 首部；PSH 不为字节流建立应用报文边界，接收应用仍需自行分帧。',
    ],
    pitfalls: [
      'Ack 不是最后收到的字节号，且两个方向序号独立；端口号也不标识网络层的下一跳。',
      '数据偏移是 TCP 首部长度而不是 IP 首部长度；MSS、接收窗口、拥塞窗口不是同一数量。',
    ],
    difficulty: '进阶',
    frequency: 5,
    tags: ['TCP', 'Seq', 'Ack', 'MSS', '首部', '累计确认'],
  },
  {
    id: 'cn-tcp',
    subject: 'cn',
    chapter: '传输层',
    title: 'TCP 三次握手、四次挥手与状态机',
    shortTitle: 'TCP 握手挥手状态',
    summary: '握手确认双方初始序号，半关闭允许另一方向继续发送，TIME_WAIT 处理末尾确认与旧报文。',
    keyPoints: [
      '完整填写常规建连与释放的 Seq、Ack、SYN/ACK/FIN。',
      '分别追踪主动端、被动端状态，不把两端视为同时改变。',
      '解释半关闭、CLOSE_WAIT 与 TIME_WAIT 的 2MSL 等待。',
    ],
    principles: [
      '常规建连：主动端由 CLOSED 发 SYN(seq=x) 后入 SYN_SENT；监听端 LISTEN 收到后发 SYN+ACK(seq=y,ack=x+1) 并入 SYN_RECEIVED；主动端收到后回 ACK(seq=x+1,ack=y+1) 并入 ESTABLISHED，监听端收到第三报后才入 ESTABLISHED。SYN 耗一个序号，第三次纯 ACK 不耗。',
      '常规主动关闭时，发 FIN 后入 FIN_WAIT_1，收到该 FIN 的 ACK 后入 FIN_WAIT_2；对方收到 FIN 并 ACK 后入 CLOSE_WAIT，等待本地应用关闭，再发 FIN 并入 LAST_ACK。主动端收到对方 FIN，回最终 ACK 后入 TIME_WAIT，期满入 CLOSED；被动端收到最终 ACK 后入 CLOSED。半关闭期间被动端仍可发数据，主动端仍可接收。',
      'TIME_WAIT 通常由主动关闭方承担，不固定是客户端；等待 2MSL，使最终 ACK 丢失后仍可回应重传 FIN，并让旧连接的重复段失效。TIME_WAIT 中收到符合重传情形的 FIN 会重新确认并重启等待；CLOSE_WAIT 则等待本地应用结束，不能与 2MSL 混淆。',
      '挥手的 ACK 和 FIN 可在条件允许时合并成一个段，因此不是必然四报。若 FIN_WAIT_1 收到对方 FIN、自己的 FIN 尚未被确认，可入 CLOSING，待确认后入 TIME_WAIT；若收到的 FIN 同时确认自己的 FIN，则可直接入 TIME_WAIT。RST 是复位而非正常 FIN 释放流程。',
    ],
    pitfalls: [
      '第三次握手不能省：两报尚未让被动端确认主动端已收到自己的 SYN；含数据的第三报会消耗数据长度的序号。',
      '不能把 FIN_WAIT_2 解释为等待自己发 FIN，或让被动端在收到首个 FIN 后立即 CLOSED；标志、状态和确认号需分方向逐步写。',
    ],
    difficulty: '较难',
    frequency: 5,
    tags: ['TCP', '握手', '挥手', 'TIME_WAIT', 'CLOSE_WAIT', '状态机'],
    code: {
      language: '伪代码',
      content: `常规建连（A 主动，B 监听；三报不含应用数据）:
    A -> B: SYN, seq=x                         A: SYN_SENT
    B -> A: SYN+ACK, seq=y, ack=x+1            B: SYN_RECEIVED
    A -> B: ACK, seq=x+1, ack=y+1              A: ESTABLISHED
    B 收到第三报:                              B: ESTABLISHED

常规关闭（无在途数据；A/B 的下一发送号为 u/v）:
    A -> B: FIN+ACK, seq=u, ack=v              A: FIN_WAIT_1
    B -> A: ACK, seq=v, ack=u+1                B: CLOSE_WAIT
    A 收到对自身 FIN 的确认:                   A: FIN_WAIT_2
    B 应用关闭 -> A: FIN+ACK, seq=v, ack=u+1    B: LAST_ACK
    A -> B: ACK, seq=u+1, ack=v+1              A: TIME_WAIT
    B 收到最终 ACK:                           B: CLOSED
    A 正常等待 2MSL 后:                        A: CLOSED`,
      recallRanges: [[2, 5], [8, 14]],
    },
  },
  {
    id: 'cn-tcp-reliability-flow',
    subject: 'cn',
    chapter: '传输层',
    title: 'TCP 超时重传、RTO、SACK 与流量控制',
    shortTitle: 'TCP 重传与流控',
    summary: '可靠性依靠字节编号和重传，接收窗口限制对端的数据在途量，RTO 随测得 RTT 调整。',
    keyPoints: [
      '按 RTT 样本更新平滑 RTT、偏差和 RTO，识别重传样本歧义。',
      '区分累计确认、重复 ACK 和 SACK 所表达的范围。',
      '用 rwnd、cwnd、已发未确认量算还能发送多少数据。',
    ],
    principles: [
      'TCP 用校验和检错，接收端按字节编号排序、去重并累计确认；缺失段可由最早未确认数据的重传超时触发补发，也可由重复 ACK 触发快重传。重传不能改变对应数据的原序号。SACK 需双方协商，选项每个块的左右边界表示已收半开区间 [left,right)，能指出累计 Ack 之后已收的数据，不替代累计 Ack。',
      '采用经典估计：首样本 R 得 SRTT=R、RTTVAR=R/2；后续先以旧 SRTT 更新 RTTVAR=(3/4)RTTVAR+(1/4)|SRTT−R|，再更新 SRTT=(7/8)SRTT+(1/8)R；RTO=SRTT+max(G,4RTTVAR)，G 为时钟粒度。RFC 6298 建议初始 RTO 1 s、计算不足 1 s 时取 1 s，题目可另给口径；超时后 RTO 指数退避翻倍。',
      'Karn 原则通常不以重传段的 ACK 计算 RTT，因为不知确认原发还是重传；若时间戳可消除歧义，可得到有效样本。例：SRTT=100 ms、RTTVAR=20 ms、新 R=140 ms、G=1 ms，更新得 RTTVAR=25 ms、SRTT=105 ms，未施加下限时 RTO=205 ms；按上述下限应取 1 s。',
      'TCP 广告 rwnd 反映接收缓冲可用容量，窗口扩大选项可把 16 位值乘 2ˢ（握手中的窗口字段本身不缩放）。用统一字节单位，允许的未确认量≤min(rwnd,cwnd)，可新发量=max(0,min(rwnd,cwnd)−FlightSize)；例 rwnd=6000、cwnd=10000、在途 4000 B，可再发 2000 B。零窗口时暂停普通新数据，用持续计时器的探测防止窗口更新丢失导致双方永久等待。',
    ],
    pitfalls: [
      '重传计时器和零窗口持续计时器解决不同问题；rwnd 为 0 不是网络拥塞的直接证据。',
      '流量控制保护接收端，拥塞控制保护网络；RTO 不等于一个固定 RTT，也不能拿普通 IP TTL 推算。',
    ],
    difficulty: '较难',
    frequency: 5,
    tags: ['TCP', 'RTO', 'RTT', 'Karn', 'SACK', 'rwnd', '零窗口'],
  },
  {
    id: 'cn-congestion',
    subject: 'cn',
    chapter: '传输层',
    title: 'TCP 慢开始、拥塞避免与 Reno 快恢复',
    shortTitle: 'TCP 拥塞窗口曲线',
    summary: '拥塞控制按确认与丢包反馈调节 cwnd；超时与三个重复 ACK 的恢复曲线不同。',
    keyPoints: [
      '用 MSS 统一 cwnd、ssthresh 和在途数据量的单位。',
      '按题设教材模型画每轮慢开始和拥塞避免曲线。',
      '区分 Reno 快重传/快恢复、超时退回慢开始与 Tahoe。',
    ],
    principles: [
      'cwnd 约束向网络注入的数据，rwnd 约束接收缓冲，实际发送还受二者最小值限制。教材简化模型常设初始 cwnd=1 MSS：cwnd<ssthresh 时正常逐段 ACK 使每 RTT 约翻倍；达到门限后拥塞避免，每 RTT 约加 1 MSS。例门限 8 MSS，轮首窗口依次为 1、2、4、8、9、10、11；跨门限的增长细节按题设。',
      '经典 Reno 在第 3 个同号重复 ACK 到达时设 ssthresh=max(FlightSize/2,2 MSS)，快速重传缺失段，进入快恢复并置 cwnd=ssthresh+3 MSS；每个额外重复 ACK 可加 1 MSS。收到首个推进累计确认的新 ACK（包括部分确认）即消除膨胀，令 cwnd=ssthresh、转拥塞避免；NewReno 对部分确认的处理不同。FlightSize 是当前已发未确认量，不必等于 cwnd。',
      '重传超时则把 ssthresh 按在途量减半并保留下限，cwnd 降至 1 MSS 后慢开始，同时对 RTO 退避。例在途 12 MSS 收到 3 个重复 ACK，门限 6、快恢复入口窗口 9、恢复后窗口 6 MSS；在途 10 MSS 超时，门限 5、窗口 1 MSS。',
      'Tahoe 在三个重复 ACK 触发快重传后也退回慢开始，没有 Reno 式快恢复。示意代码按每个 ACK 新确认 1 MSS；一般慢开始每个新 ACK 的增长不超过 min(新确认字节数,MSS)。教材逐 RTT 曲线忽略延迟 ACK、接收窗口限制、应用受限等因素，不能当成所有 TCP 实现的精确轨迹。',
    ],
    pitfalls: [
      '三个重复 ACK 是已有确认后的三次重复，不是从首次 ACK 起总共三个；乱序可制造重复 ACK，丢包也不一定是拥塞。',
      '不能把 Reno 快恢复入口写成 cwnd=1，也不能忘掉快恢复结束后的去膨胀；题目给单位 MSS 时勿与字节公式混算。',
    ],
    difficulty: '较难',
    frequency: 5,
    tags: ['TCP', 'Reno', 'cwnd', 'ssthresh', '慢开始', '拥塞避免', '快恢复'],
    code: {
      language: '伪代码',
      content: `经典 Reno 示意（cwnd、ssthresh、FlightSize 单位均为字节）:
    普通新 ACK（不在快恢复中；本模型每次新确认 1 MSS）:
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

    快恢复收到首个推进累计确认的新 ACK（可为部分确认）:
        cwnd = ssthresh
        退出快恢复，进入拥塞避免

    重传超时:
        ssthresh = max(FlightSize / 2, 2 * MSS)
        cwnd = MSS
        退出快恢复并重新慢开始
        重传最早未确认报文段，并将 RTO 翻倍`,
      recallRanges: [[3, 6], [9, 12], [15, 15], [18, 19], [22, 25]],
    },
  },
  {
    id: 'cn-app-architectures',
    subject: 'cn',
    chapter: '应用层',
    title: 'C/S 与 P2P 架构、文件分发下界',
    shortTitle: 'C/S 与 P2P 架构',
    summary: 'C/S 集中提供服务，P2P 让接收者也贡献资源，但分散管理需要处理节点的不稳定性。',
    keyPoints: [
      '比较服务器和对等节点的角色、扩展性与管理成本。',
      '由服务器上传、客户端最慢下载和全体上传能力找分发瓶颈。',
      '区分理想分发时间下界与实际协议完成时间。',
    ],
    principles: [
      'C/S 中服务器常在线并提供可定位的服务，客户端主动请求；P2P 节点同时请求与提供资源，节点数增加可贡献上传能力，但发现、可用性和一致性管理更复杂。混合式应用可集中做发现，再由节点直接传数据；P2P 不等于完全没有服务器。',
      '理想模型中，文件长 F bit，分给 N 个最初没有文件的客户端，服务器上传速率 uₛ、客户端 i 的上传 uᵢ、最慢下载 d_min，忽略其他瓶颈。C/S 时间下界为 max(NF/uₛ,F/d_min)；P2P 下界为 max(F/uₛ,F/d_min,NF/(uₛ+Σuᵢ))：至少由源注入一份、每人下载一份、全网累计提供 N 份。',
      '例 F=10 Mbit、N=4、uₛ=10 Mb/s、d_min=5 Mb/s、Σuᵢ=10 Mb/s，C/S 下界 4 s，P2P 下界 2 s；此例只是无开销和稳定节点等条件下的容量下界，实际调度、分块、排队与重传仍可增大时间。',
    ],
    pitfalls: [
      'P2P 的最慢客户端仍需下载全文件，不会因总上传够大而突破 F/d_min；所有客户端最初无数据时也不能省掉源的首份注入。',
      '上、下载速率和文件长度必须统一 bit/s、bit；架构角色不是传输协议名称，C/S 并不专属于 TCP。',
    ],
    difficulty: '进阶',
    frequency: 3,
    tags: ['C/S', 'P2P', '文件分发', '应用架构'],
  },
  {
    id: 'cn-dns',
    subject: 'cn',
    chapter: '应用层',
    title: 'DNS 层次解析、查询字段与缓存',
    shortTitle: 'DNS 解析与缓存',
    summary: 'DNS 通过层次查询与资源记录解析域名，缓存减少串行查询的开销。',
    keyPoints: [
      '识别常见资源记录及根、顶级域和权威服务器的职责。',
      '区分主机递归请求和解析器到各级服务器的迭代。',
      '识别 DNS 关键字段、TTL、端口与查询耗时。',
    ],
    principles: [
      'DNS 命名层次为根、顶级域、下级域。典型无缓存流程：主机向本地解析器递归求解，解析器依次向根、顶级域和权威服务器迭代查询；根和顶级域常返回转介 NS，而非目标地址。本地解析器返回结果并按资源记录 TTL 缓存，命中有效缓存可跳过相应查询。',
      'DNS 报文首部含 16 位 ID、标志和四类计数（问题、回答、权威、附加）；QR 区分查询/响应，RD 请求递归、RA 表示可递归，AA 表示权威回答、TC 表示截断，RCODE 表示结果。问题给名称/类型/类别，资源记录有名称/类型/类别/TTL/长度/数据；A 对应 IPv4、AAAA 对应 IPv6、CNAME 是别名、NS 是名称服务器、MX 是邮件服务器及优先值。',
      '传统 DNS 通常向服务器 UDP 53 查询，TC=1 的截断响应可改用 TCP 53 重试，完整区域传送 AXFR 用 TCP。忽略处理且不复用缓存时，若解析器串行访问三台服务器，解析耗时包括主机↔解析器 RTT 与三次上游 RTT，不能把三次串行查询当成同时完成。',
    ],
    pitfalls: [
      '递归要求被询问者继续求解，迭代允许给下一站；根服务器不是所有域名地址的集中数据库。',
      'DNS 不是只用 UDP，TTL 也不是 IP 跳数；CNAME 指域名别名、MX 指邮件交换信息，不能当作普通 IP 记录。',
    ],
    difficulty: '进阶',
    frequency: 4,
    tags: ['DNS', '递归', '迭代', 'TTL', '资源记录'],
  },
  {
    id: 'cn-ftp',
    subject: 'cn',
    chapter: '应用层',
    title: 'FTP 控制连接与主动、被动数据连接',
    shortTitle: 'FTP 两类连接',
    summary: 'FTP 在独立的控制连接上发送命令，用另建的数据连接传文件或目录列表。',
    keyPoints: [
      '区分 TCP 21 控制连接与数据连接生命周期。',
      '按 PORT/EPRT、PASV/EPSV 判断哪端发起数据连接。',
      '解释典型主动模式的端口 20 与被动模式的服务端端口。',
    ],
    principles: [
      '客户端从本地临时端口连接服务器 TCP 21，控制连接在会话中通常保持，用于 USER、PASS、RETR、STOR 等命令和三位数字响应；文件及目录列表在单独的数据连接传输，完成一次传输后通常关闭该数据连接。',
      '主动模式：客户端通过 PORT/EPRT 告知自己的监听端点，服务器主动连接它；传统默认服务器数据源端口为 TCP 20。被动模式：服务器对 PASV/EPSV 告知数据监听端口，客户端主动连接该服务端端口，不要求为 20。',
      '经典 PASV 回应中的 p₁、p₂ 给端口 p=256p₁+p₂；例 p₁=195、p₂=80，端口为 50000。被动模式让客户端发起控制和数据两个连接，通常更容易穿过限制外部新连接的 NAT/防火墙，但服务端仍需正确配置数据端口范围。',
    ],
    pitfalls: [
      '“FTP 数据端口永远是 20”错误；被动模式也没有取消第二条数据连接。',
      '主动/被动指谁发起数据连接，不是上传/下载方向；FTP 明文传凭证和数据，不能与加密的 SFTP 协议混为一谈。',
    ],
    difficulty: '基础',
    frequency: 3,
    tags: ['FTP', '21', '20', 'PORT', 'PASV', '主动', '被动'],
  },
  {
    id: 'cn-email',
    subject: 'cn',
    chapter: '应用层',
    title: 'SMTP、POP3、IMAP 与 MIME 邮件流程',
    shortTitle: '邮件协议与 MIME',
    summary: 'SMTP 提交或转送邮件，POP3/IMAP 从邮箱访问邮件，MIME 描述附件及非 ASCII 内容。',
    keyPoints: [
      '按用户代理、发送服务器、接收服务器和收信客户端追踪邮件。',
      '辨认 SMTP 命令顺序，区分信封地址与邮件内容首部。',
      '比较 POP3 下载和 IMAP 同步，识别 MIME 的编码字段。',
    ],
    principles: [
      '典型路径：用户代理经 SMTP 向发送服务器提交，发送服务器通过 DNS MX 查接收域邮件服务器，再经 SMTP 转送；收信用户用 POP3 或 IMAP 访问邮箱。服务器间 SMTP 常用 TCP 25，客户端提交常用 587；传统 POP3 为 110、IMAP 为 143，隐式 TLS 的 POP3S/IMAPS 常用 995/993，SMTP 提交的隐式 TLS 常用 465。',
      'SMTP 基本会话顺序为建立 TCP、服务器问候、EHLO/HELO、MAIL FROM、一个或多个 RCPT TO、DATA、完整邮件数据（邮件首部、空行、正文）、单独一行“.”结束、QUIT；信封的 MAIL FROM/RCPT TO 用于投递，不必等同内容首部的 From/To。SMTP 是推送，用户接收邮箱的协议不是反向 SMTP。',
      'POP3 常按认证→事务→更新阶段下载邮件，是否删除取决于命令和客户端设置；IMAP 把服务器邮箱作为主要存储，支持文件夹、标记、按需获取和多端同步。MIME 的 Content-Type 表示内容类型，Content-Transfer-Encoding 可给 Base64/quoted-printable，multipart 用 boundary 分部；MIME 是内容格式扩展，不是传输连接协议。',
    ],
    pitfalls: [
      'POP3 不必然下载后马上删除，IMAP 也不是发信协议；SMTP 转送端口与用户提交端口要分清。',
      'Base64 是编码而非加密；MIME 可承载图片附件，但不改变 SMTP 与收信协议的角色。',
    ],
    difficulty: '基础',
    frequency: 3,
    tags: ['SMTP', 'POP3', 'IMAP', 'MIME', 'MX', '电子邮件'],
  },
  {
    id: 'cn-http',
    subject: 'cn',
    chapter: '应用层',
    title: 'HTTP 版本演进、RTT 计算与状态码',
    shortTitle: 'HTTP 演进与计算',
    summary: 'HTTP 从逐连接传对象演进到多路复用，需区分应用层和传输层的队头阻塞。',
    keyPoints: [
      '比较非持久、持久串行与 HTTP/1.1 流水线的连接和等待开销。',
      '解释 HTTP/2 多流 TCP 与 HTTP/3 QUIC 的阻塞差异。',
      '读取请求/响应字段与常见 2xx～5xx 状态码，计算理想 RTT 成本。',
    ],
    principles: [
      'HTTP/1.x 请求行含方法、目标和版本；状态行含版本、三位码，后面是首部、空行和可选正文。Host（1.1）、Content-Length、Content-Type、Cache-Control 等描述定位与内容/缓存；POST 等也可带请求正文。协议本身无状态，会话可借 Cookie 等维护。HTTP/1.0 默认非持久（可有 Keep-Alive 扩展），HTTP/1.1 默认持久。',
      '忽略 DNS、TLS、处理及请求发送时间、无并行连接时，非持久 TCP 获取一个对象通常需 1 RTT 建连+1 RTT 请求响应+对象发送时间 T，即 2RTT+T。先取 HTML 再串行取 n 个对象：非持久为 2(n+1)RTT+ΣT；一条持久连接无流水线为 (n+2)RTT+ΣT；收到 HTML 后把 n≥1 个对象请求一批流水线化，理想为 3RTT+ΣT。例 n=3、RTT=50 ms、ΣT=40 ms，分别为 440、290、190 ms。',
      'HTTP/1.1 流水线允许不等前一个响应就发送后续请求，但响应按请求顺序返回，存在应用层队头阻塞；HTTP/2 用二进制帧和流编号在一条 TCP 上多路复用，配合首部压缩，消除这种跨流响应排队，但 TCP 丢失字节仍可阻塞连接所有流。HTTP/3 在 UDP 上使用 QUIC，多条独立有序流减少丢包导致的跨流传输层队头阻塞，并整合 TLS 安全握手。',
      '200 成功，201 已创建，204 成功且无内容；301 永久重定向、302 临时重定向（历史客户端可改方法），307/308 临时/永久重定向且要求保留方法；304 表示条件 GET/HEAD 请求的表示未修改，响应不得携带正文。400 请求有误，401 缺少/无效认证凭据，403 拒绝，404 未找到，500 服务端内部错误，502 网关收到无效上游响应，503 暂不可用。',
    ],
    pitfalls: [
      'HTTP/2 不能消除 TCP 的跨流丢包阻塞；HTTP/3 也仍有单个流内的有序等待和共享拥塞控制。',
      '这组时延是串行理想模型；HTTPS 首次握手、并行下载、缓存命中或 TCP 发送窗口都会改变结果，不能把所有版本固定算成 2RTT。',
    ],
    difficulty: '进阶',
    frequency: 5,
    tags: ['HTTP/1.0', 'HTTP/1.1', 'HTTP/2', 'HTTP/3', 'QUIC', '队头阻塞', '状态码'],
  },
];
