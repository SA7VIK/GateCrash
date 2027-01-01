/* Computer Networks, the exam way: see dl.cjs for the form */
const rules = {
  layers: ['Who talks to whom?', 'application: programs,  transport: processes (ports),  network: hosts (IP),  link: neighbours (MAC)', 'A frame is packed from the top down: application, TCP or UDP, IP, Ethernet outside.'],
  hop: ['What changes on the way', 'MAC addresses change at every router, IP addresses stay', 'A hub reads nothing, a switch reads MAC, a router reads IP. A NAT box also writes a new source IP and port.'],
  heads: ['Headers', 'bytes on the line = data + segments · (TCP + IP + link header)', 'segments = ⌈data / MSS⌉. TCP 20, UDP 8, IP 20, Ethernet 18 bytes.'],
  widths: ['Sizes to know', 'port 16,  IPv4 32,  MAC 48,  sequence number 32 bits', ''],
  tt: ['Transmission time', 'T_{t} = L / B', 'L: length in bits (bytes · 8), B: bits per second.'],
  tp: ['Propagation time', 'T_{p} = d / v', 'd: length of the cable, v: speed of the signal. The size of the packet does not matter.'],
  sf: ['P packets over N links, store and forward', 'T = (N + P − 1) · T_{t} + N · T_{p}', 'The first packet pays every link. Each other one comes one T_{t} later. Links of different speed: the slowest one sets the distance.'],
  bdp: ['Bits on the way', 'B · T', 'With T = T_{p} for one way, or the round trip time for “before the first answer”.'],
  best: ['Best packet size', 'p = √(M · h / (N − 1))', 'M: bytes of the message, h: header, N: number of links.'],
  circ: ['Circuit switching', 'T = set-up + bits / rate of the circuit', 'With time slots: rate = B / number of slots. The number of links does not matter.'],
  binom: ['k of n are active', 'P = C(n, k) · p^{k} · (1 − p)^{n − k}', ''],
  kinds: ['Kinds of switching', 'circuit: set-up and fixed rate,  virtual circuit: set-up and one way,  datagram: nothing of it', 'Only datagrams carry the full address and may arrive in another order.'],
  narrow: ['Throughput of a way', 'the slowest link decides', 'A shared link counts with its share.'],
  /* errors */
  ham: ['Hamming distance d of a code', 'notice d − 1 flips,   repair ⌊(d − 1) / 2⌋ flips', 'So to repair t flips, d ≥ 2t + 1. To notice t, d ≥ t + 1.'],
  hamb: ['Hamming code', '2^{r} ≥ m + r + 1', 'm data bits, r check bits. One more parity bit also notices two flips. The XOR of all places with a 1 names the wrong place.'],
  crc: ['CRC', 'append r zeros, divide with XOR, send data and remainder', 'r = degree of the generator = its bits − 1. The receiver gets the remainder 0.'],
  crcf: ['What a CRC catches', 'every single flip, every burst up to r bits', 'All odd numbers of flips, if x + 1 divides the generator (even number of terms).'],
  csum: ['Internet checksum', 'add, add the carry back, flip all bits', ''],
  parity: ['Parity', 'one parity bit notices only an odd number of flips', 'With a parity bit for each row and each column: (rows + 1) · (columns + 1) bits.'],
  stuff: ['Bit stuffing', 'after five 1s in a row, put in a 0', 'The receiver takes this 0 out. Byte stuffing: one escape byte before each flag or escape byte.'],
  /* access */
  csma: ['CSMA/CD, smallest frame', 'L ≥ 2 · T_{p} · B', 'The sender must still be sending when the crash comes back. Delay of repeaters belongs to T_{p}.'],
  eff: ['CSMA/CD, efficiency', '1 / (1 + 5a),   a = T_{p} / T_{t}', ''],
  back: ['Back-off after the n-th collision', 'wait K slots, K from 0 to 2^{n} − 1', 'Two stations meet again with the probability 1 / 2^{n}.'],
  aloha: ['ALOHA', 'pure: 18.4% at best,   slotted: 36.8% at best', 'S = G · e^{−2G} and S = G · e^{−G}.'],
  one: ['Exactly one of n sends', 'P = n · p · (1 − p)^{n − 1}', 'Expected number of slots until a success: 1 / P.'],
  dom: ['Domains', 'each port of a switch or router is one collision domain, a hub adds none', 'Only a router cuts a broadcast domain.'],
  learn: ['A switch', 'learns from the source address, sends by the destination address', 'Not in the table: out of all other ports.'],
  pad: ['Ethernet frame', 'data part at least 46 bytes, frame 64 to 1518 bytes', ''],
  /* routing */
  dv: ['Distance vector', 'D(x, y) = min over neighbours v of c(x, v) + D(v, y)', 'RIP. Only neighbours talk. Bad news travels slowly, 16 means “cannot be reached”.'],
  ls: ['Link state', 'flood your links, then run Dijkstra on the map', 'OSPF. Each link is listed by both of its ends.'],
  dij: ['Dijkstra', 'finish the nearest open node, then make its neighbours nearer', ''],
  protos: ['Routing protocols', 'RIP: distance vector, UDP.  OSPF: link state, straight on IP.  BGP: paths, TCP', 'RIP and OSPF work inside one autonomous system, BGP between them.'],
  hier: ['Two levels of routing', 'best region size √N', 'Entries: routers in a region + number of regions − 1.'],
  /* IP */
  hosts: ['Addresses in a /n network', '2^{32 − n} addresses,   2^{32 − n} − 2 hosts', 'The first address names the network, the last one is the broadcast.'],
  block: ['Which block?', 'block size = 2^{free bits of this byte}, blocks begin at its multiples', 'Round the byte down for the network. Next block − 1 gives the broadcast.'],
  vlsm: ['Subnets of different sizes', 'hosts + 2, rounded up to a power of 2, the largest first', ''],
  super: ['Joining networks', '2^{k} neighbouring /n blocks → one /(n − k)', 'The first address must be a multiple of the new block size.'],
  lpm: ['Forwarding', 'of all lines that fit, the longest prefix wins', ''],
  frag: ['Fragments', 'data per fragment = 8 · ⌊(MTU − header) / 8⌋,   offset = first byte / 8', 'MF = 0 only in the last one. They are put together at the destination.'],
  arp: ['Helpers of IP', 'ARP: IP → MAC,  DHCP: gives addresses,  ICMP: error messages,  TTL: ends circles', 'ARP asks for the next hop. DHCP: discover, offer, request, acknowledge.'],
  nat: ['NAT', 'new source IP and port, so also a new checksum', ''],
  /* transport */
  sw: ['Stop and wait', 'η = T_{t} / (T_{t} + 2T_{p}) = 1 / (1 + 2a)', 'a = T_{p} / T_{t}. Add the time of the ACK, if it is given.'],
  win: ['Sliding window', 'η = W / (1 + 2a),   full at W = 1 + 2a', 'a = T_{p} / T_{t}. 1 + 2a = (T_{t} + 2T_{p}) / T_{t}.'],
  seqb: ['Sequence numbers', 'selective repeat: 2^{k} ≥ 2W,   Go-Back-N: 2^{k} ≥ W + 1', 'k bits for a window of W frames.'],
  gbn: ['After a loss', 'Go-Back-N: the lost frame and all after it again,   selective repeat: only the lost one', ''],
  wrap: ['Numbers start again', 't = 2^{k} bytes / (bytes per second)', 'TCP: k = 32, and every byte has a number.'],
  tcpn: ['TCP numbers', 'sequence number = first byte,   ACK = next byte that is missing', 'SYN and FIN use up one number each. Data starts at the first number + 1.'],
  rwnd: ['Receive window', 'buffer − (received − read)', 'On the way at most min(cwnd, rwnd).'],
  rtput: ['Speed with a window', 'window / RTT', ''],
  tcps: ['States of TCP', 'FIN sent: FIN-WAIT-1,  ACK for it: FIN-WAIT-2,  FIN of the other side: TIME-WAIT', ''],
  udp: ['UDP', 'ports, length, checksum: 8 bytes, and nothing else', 'No order, no repetition, no brakes: that is TCP.'],
  /* congestion */
  slow: ['Slow start, then avoidance', 'below ssthresh: · 2 per RTT,   from ssthresh on: + 1 MSS per RTT', 'Doubling stops exactly at ssthresh.'],
  loss: ['After a loss', 'ssthresh = cwnd / 2.  Timeout: cwnd = 1 MSS.  Three equal ACKs (Reno): cwnd = cwnd / 2', 'Old Tahoe goes to 1 in both cases.'],
  rtt: ['Timeout of TCP', 'Est = (1 − α) · Est + α · S,   timeout = Est + 4 · Dev', 'Usually α = 1/8 and β = 1/4 for Dev = (1 − β) · Dev + β · |S − Est|.'],
  saw: ['Average speed of a saw', '(W_{min} + W_{max}) / 2 · MSS / RTT', ''],
  /* applications */
  dns: ['DNS', 'name → IP address, over UDP port 53', 'Iterative: root, TLD, domain, one after another. Answers may come from a cache. MX names the mail server.'],
  http: ['HTTP, counted in RTT', 'new connection each: 2 per object,   one connection: 1 + 1 per object', 'With pipelining all objects after the page take 1 RTT together. k parallel connections fetch k objects at once.'],
  mail: ['Mail', 'send: SMTP,   fetch: POP3 or IMAP', 'IMAP leaves the mails on the server.'],
  appl: ['Application protocols', 'over TCP: HTTP 80, SMTP 25, FTP 21 and 20;   over UDP: DNS 53', 'FTP has one connection for commands and one for data.'],
  sock: ['Sockets', 'server: socket, bind, listen, accept, recv, send;   client: socket, connect, send, recv', 'TCP server: 1 listening socket and 1 for each client. UDP: one for all.'],
  cache: ['Web cache', 'load on the link = (1 − h) · rate · size', 'h: hit rate.'],
};
const how = {
  'cn-ly1': ['layers', `From computer to computer over many hops: hosts
**Network layer**`],
  'cn-ly2': ['layers', `Packed from the top down: HTTP, TCP, IP, Ethernet
Opened from the outside: **Ethernet, IP, TCP, HTTP**`],
  'cn-ly3': ['layers', `Network layer: S, router 1, router 2, D: 4 visits
Link layer: S 1, each router 2 (in and out), D 1: 1 + 2 + 2 + 1 = 6
**Network layer 4 times, link layer 6 times**`],
  'cn-ly4': ['widths', `UDP port 16, MAC 48, sequence number 32
IPv6 next header: 8 bits
**P 16, Q 48, R 8, S 32**`],
  'cn-ly5': ['heads', `4000 / 1000 = 4 segments
Header for each: 20 + 20 + 18 = 58
4000 + 4 · 58 = **4232** bytes`],
  'cn-ly6': ['hop', `IP is read by **a router** and by **the receiving host**
A switch reads only MAC, a hub nothing`],
  'cn-ly7': ['hop', `New link header on every link: **the router takes off the old one and makes a new one**
**The destination IP address stays the same**`],
  'cn-ly-m1': ['hop', `A link header is good for one link only
**The Ethernet (link) header**`],
  'cn-ly-m2': ['heads', `Frame: 1460 + 20 + 20 + 18 = 1518 bytes
1460 / 1518 = 0.9618
**96.18** percent`],
  'cn-ly-m3': ['appl', `Programs speak **DNS** and **HTTP**
ARP works for the link, TCP for processes`],
  'cn-ly-m4': ['heads', `UDP 8, IP 20, Ethernet 18
8 + 20 + 18 = **46** bytes`],
  'cn-ly-g1': ['heads', `⌈10500 / 1000⌉ = 11 segments
11 · (20 + 20 + 18) = 11 · 58 = 638
10500 + 638 = **11138** bytes`],
  'cn-ly-g2': ['hop', `The hub reads nothing
**The switch**, **the router** and **host D** read a MAC address`],
  'cn-ly-g3': ['hop', `A new header by A and by every router, not by a switch
1 + 3 = **4**`],
  'cn-ly-g4': ['hop', `A switch sends the frame on as it is
**None of the address fields**`],
  'cn-layer-x1': ['heads', `3000 / 1000 = 3 segments, each 1000 + 20 + 20 = 1040 bytes
Link 1: 3 · (1040 + 18) = 3174. Link 2: 3 · (1040 + 8) = 3144
3174 + 3144 = **6318** bytes`],
  'cn-layer-x2': ['dom', `Interface 1: router–switch 1, hosts 5, switch–hub 1: 1 + 5 + 1 = 7
Interface 2: the hub with its hosts: 1
Interface 3: router–S1 1, hosts 2, S1–S2 1, hosts 3: 1 + 2 + 1 + 3 = 7
7 + 1 + 7 = **15**`],
  'cn-layer-x3': ['hop', `IP addresses stay from end to end
**The source MAC address changes at R1 and at R2**`],
  'cn-layer-x4': ['layers', `Process: **transport**. Path through networks: **network**
Shared medium, neighbours: **data link layer**, for access and for errors`],
  /* switching */
  'cn-sw1': ['tt', `L = 1000 · 8 = 8000 bits, B = 1000 bits per ms
8000 / 1000 = **8** ms`],
  'cn-sw2': ['tt tp', `B is only in T_{t}, and the cable in T_{p} stays the same
**Only the transmission time gets shorter**`],
  'cn-sw3': ['sf', `T_{t} = 5000 / 10 = 500 µs (10 bits per µs), P = 2, N = 2
(2 + 2 − 1) · 500 + 2 · 20 = 1500 + 40 = 1540
The switch waits 35 µs: 1540 + 35 = **1575** µs`],
  'cn-sw4': ['sf', `N = 3, 1 byte = 1 µs. (N + P − 1) · packet
T1 = 3 · 1100 = 3300
T2 = (3 + 9) · 200 = 2400. T3 = (3 + 19) · 150 = 3300
**T1 = T3 and T3 > T2**`],
  'cn-sw5': ['sf', `T_{t} = 1000 / 1000 = 1 ms, T_{p} = 1 ms, N = 3, P = 1000
(3 + 1000 − 1) · 1 + 3 · 1 = 1002 + 3 = **1005** ms`],
  'cn-sw6': ['tt tp', `p = 50000 · 8 / 1000 = 400 ms
q = 10^{7} m / (2 · 10^{8} m/s) = 0.05 s = 50 ms
**p = 400, q = 50**`],
  'cn-sw7': ['tp bdp', `T_{p} = 3 · 10^{6} / (2 · 10^{8}) = 0.015 s
10^{7} · 0.015 = **150000** bits`],
  'cn-sw8': ['kinds', `Virtual circuit: **set-up first**, **one way for all packets**
So **the routers must remember each circuit**`],
  'cn-sw9': ['circ', `640000 / 64000 = 10 s
0.5 + 10 = **10.5** s`],
  'cn-sw-m1': ['tp', `2 · 10^{6} / (2 · 10^{8}) = 0.01 s
= **10** ms`],
  'cn-sw-m2': ['sf', `T_{t} = 1500 · 8 / 12000 = 1 ms, T_{p} = 1 ms, N = 3, P = 1
3 · 1 + 3 · 1 = **6** ms`],
  'cn-sw-m3': ['bdp', `10^{8} · 0.04 = 4000000 bits
4000000 / 8 = **500000** bytes`],
  'cn-sw-m4': ['kinds', `Full address in every packet, any order
**Datagram (packet) switching**`],
  'cn-sw-g1': ['sf', `T_{t} = 2000 / 1000 = 2 ms, N = 4, P = 4
(4 + 4 − 1) · 2 = **14** ms`],
  'cn-sw-g2': ['best', `p = √(1000 · 40 / 2) = √20000 ≈ 141 bytes: about 7 packets
Try the neighbours that divide 1000, T = (P + 2) · (1000 / P + 40)
5: 7 · 240 = 1680. 8: 10 · 165 = 1650. 10: 12 · 140 = 1680
**8** packets`],
  'cn-sw-g3': ['narrow', `10 Mbps, 1000 / 100 = 10 Mbps, 5 Mbps: the slowest is 5
50 · 8 = 400 Mbit
400 / 5 = **80** s`],
  'cn-sw-g4': ['tp', `Up and down: 2 · 36000 = 72000 km
7.2 · 10^{7} / (3 · 10^{8}) = 0.24 s
= **240** ms`],
  'cn-switch-x1': ['sf', `8000 bits: 1 ms, 2 ms, 1 ms on the three links
First packet: 1 + 2 + 1 + 3 · 2 = 10 ms
The other 9 follow in steps of the slowest link: 9 · 2 = 18
10 + 18 = **28** ms`],
  'cn-switch-x2': ['circ', `2048 / 32 = 64 kbps
320000 / 64000 = 5 s
0.2 + 5 = **5.2** s`],
  'cn-switch-x3': ['best', `M = 27000, h = 40, N − 1 = 3
p = √(27000 · 40 / 3) = √360000 = **600** bytes`],
  'cn-switch-x4': ['binom', `The link serves 2 users, so count 3, 4 and 5 active ones
C(5, 3) · 0.2^{3} · 0.8^{2} = 0.0512
C(5, 4) · 0.2^{4} · 0.8 = 0.0064, and 0.2^{5} = 0.00032
0.0512 + 0.0064 + 0.00032 = **0.058**`],
  'cn-switch-x5': ['kinds', `Datagrams go their own ways: **another order is possible**
Virtual circuit: **all packets follow the same path**`],
  /* errors */
  'cn-er1': ['parity', `Two flips: the number of 1s stays even
**The receiver does not notice**`],
  'cn-er2': ['crc', `x⁴ + x + 1 has the degree **4**`],
  'cn-er3': ['crc', `Generator 1011, r = 3: divide 01011011 000
Remainder 101
Sent: **01011011101**`],
  'cn-er4': ['crc', `Generator 1011, r = 3: divide 11000 000
11000000 → 1110000 → 101000 → 100
Check bits **100**`],
  'cn-er5': ['ham', `The words differ in 5, 5 and 10 places: p = 5
q = ⌊(5 − 1) / 2⌋ = 2
**p = 5, q = 2**`],
  'cn-er6': ['crc', `Generator 1001, r = 3: divide 110001011 000
Remainder **100**`],
  'cn-er7': ['ham', `t = 3
2 · 3 + 1 = **7**`],
  'cn-er8': ['csum', `9 + 6 + 12 = 27 = 1 1011
1011 + 1 = 1100
Flip: **0011**`],
  'cn-er9': ['crcf', `r = 4: **one flipped bit** and **every burst of length 4 or less**
x⁴ + x + 1 has 3 terms, an odd number: not all odd errors`],
  'cn-er-m1': ['stuff', `0 11111|11 0 11111|1 0: a 0 after each five 1s
**2** bits`],
  'cn-er-m2': ['ham', `10101100 ⊕ 11100101 = 01001001
It has **3** ones`],
  'cn-er-m3': ['crc', `Generator 1101, r = 3: divide 101101 000
Remainder 010
**101101010**`],
  'cn-er-m4': ['hamb', `m = 11. r = 3: 8 ≥ 15? No
r = 4: 16 ≥ 11 + 4 + 1 = 16. Yes: **4**`],
  'cn-er-g1': ['stuff', `6 data bytes, 3 of them are 7E or 7D: 6 + 3 = 9
Two flags: 9 + 2 = **11** bytes`],
  'cn-er-g2': ['stuff', `18 bits, two zeros follow five 1s
18 − 2 = **16** bits`],
  'cn-er-g3': ['crcf', `x + 1 must divide it: an even number of terms, and the last term must be 1
**x³ + 1**`],
  'cn-er-g4': ['parity', `4 rows, 5 columns
5 · 6 = **30** bits`],
  'cn-error-x1': ['crc crcf', `10110110 0000 divided by 10011: remainder 1011, sent **101101101011**
**Every single flip** is noticed
r = 4: **every burst up to 4 bits** is noticed`],
  'cn-error-x2': ['csum', `A5C3 + 7B2E = 120F1, and 20F1 + 1 = 20F2
20F2 + F00D = 110FF, and 10FF + 1 = 1100
Flip: EEFF = 14 · 4096 + 14 · 256 + 15 · 16 + 15 = **61183**`],
  'cn-error-x3': ['hamb', `Places with a 1: 1, 3, 4, 5, 8, 10, 11
XOR: 1 ⊕ 3 = 2, ⊕ 4 = 6, ⊕ 5 = 3, ⊕ 8 = 11, ⊕ 10 = 1, ⊕ 11 = 10
Wrong bit: **10**`],
  'cn-error-x4': ['hamb', `m = 64. r = 7: 128 ≥ 64 + 7 + 1 = 72. Yes (r = 6: 64 is too small)
One more bit to notice double flips: 7 + 1 = **8**`],
  'cn-error-x5': ['ham', `The XOR of any two words is again one of the four: **closed under XOR**
So d = fewest 1s in a word: 0011011 and 1101100 have 4: **d = 4**
Notice d − 1 = **3 bits**, repair only 1`],
  /* access */
  'cn-mc1': ['pad', `46 − 10 = **36** bytes`],
  'cn-mc2': ['aloha', `Slotted, at G = 1: 1 / e
**36.8%**`],
  'cn-mc3': ['csma', `2 · 40 µs · 20 bits per µs = 1600 bits
1600 / 8 = **200** bytes`],
  'cn-mc4': ['csma', `1250 · 8 / 100 = 100 µs = 2 · T_{p}, so T_{p} = 50 µs
1 km / 50 µs = 1 / 0.00005 = 20000 km per second: **20000**`],
  'cn-mc5': ['csma', `T_{t} = 10000 / 500 = 20 µs, so T_{p} ≤ 10 µs
200000 km/s is 0.2 km per µs: 10 · 0.2 = **2** km`],
  'cn-mc6': ['one', `The chances differ, so add the four cases
0.1 · 0.8 · 0.7 · 0.6 = 0.0336, 0.9 · 0.2 · 0.7 · 0.6 = 0.0756
0.9 · 0.8 · 0.3 · 0.6 = 0.1296, 0.9 · 0.8 · 0.7 · 0.4 = 0.2016
0.0336 + 0.0756 + 0.1296 + 0.2016 = **0.4404**`],
  'cn-mc7': ['dom', `k switches in a row lose 2 ports for each cable: 8k − 2(k − 1)
k = 2: 16 − 2 = 14, too few. k = 3: 24 − 4 = 20, enough
**3** switches`],
  'cn-mc8': ['back', `n = 3: 2^{3} = 8 values
1 / 8 = **0.125**`],
  'cn-mc9': ['one', `n = 10, p = 0.1
10 · 0.1 · 0.9^{9} = 0.387 = **0.39**`],
  'cn-mc10': ['dom', `Each port is one: **8 collision domains**
A switch does not cut broadcasts: **1 broadcast domain**`],
  'cn-mc-m1': ['aloha', `1000 · 0.184 = **184** kbps`],
  'cn-mc-m2': ['csma', `T_{p} = 200 / (2 · 10^{8}) s = 1 µs
2 · 1 · 1000 = 2000 bits
2000 / 8 = **250** bytes`],
  'cn-mc-m3': ['eff', `5 · 0.2 = 1
1 / (1 + 1) = 0.5: **50** percent`],
  'cn-mc-m4': ['learn', `The destination is not in the table
**It sends the frame out of all ports except the one it came in on**`],
  'cn-mc-g1': ['back', `n = 4: K up to 2^{4} − 1 = 15
15 · 51.2 = **768** µs`],
  'cn-mc-g2': ['learn', `A→B: B unknown. C→D: D unknown. B→E: E unknown
B→C, D→A, C→A: known already
**3** frames`],
  'cn-mc-g3': ['one', `n = 5, p = 0.2
5 · 0.2 · 0.8^{4} = 0.4096 = **0.41**`],
  'cn-mc-g4': ['dom', `Three ports with hubs, two with computers
3 + 2 = **5**`],
  'cn-mac-x1': ['csma', `T_{p} = 500 / (2 · 10^{8}) s = 2.5 µs, repeaters 2 · 0.5 = 1 µs
One way: 2.5 + 1 = 3.5 µs
2 · 3.5 · 100 = **700** bits`],
  'cn-mac-x2': ['back one', `2 · 2 · 2 = 8 cases
Slot 0 has exactly one: 3 cases. Nobody in slot 0: all three meet in slot 1
3 / 8 = **0.375**`],
  'cn-mac-x3': ['one', `P = 4 · 0.25 · 0.75^{3} = 0.4219
1 / 0.4219 = **2.37** slots`],
  'cn-mac-x4': ['learn', `A→B: B unknown: **ports 2, 3 and 4**. The table learns A
B→A learns B. C→A: A is known: **only port 1**, learns C
D→C learns D: **all four are in the table**`],
  'cn-mac-x5': ['eff', `T_{t} = 1024 · 8 / 10 = 819.2 µs
a = 25.6 / 819.2 = 0.03125
10 / (1 + 5 · 0.03125) = **8.65** Mbps`],
  'cn-mac-x6': ['aloha csma', `CD means: **it listens while it is sending**
On the radio a sender hears mostly itself: **no CSMA/CD in wireless LANs**
Slotted ALOHA is twice as good as pure ALOHA: 36.8 against 18.4`],
  /* routing */
  'cn-ro1': ['dv', `c(A, B) + D(B, D)
3 + 4 = **7**`],
  'cn-ro2': ['ls', `The whole map is known: **Dijkstra**`],
  'cn-ro3': ['protos', `**RIP uses distance vector routing and OSPF uses link state routing**`],
  'cn-ro4': ['ls dv', `Dijkstra on the whole map costs more: S1 is right
With the same map for all there are no lasting loops: S2 is wrong
Link state settles faster: S3 is right. **S1 and S3 only**`],
  'cn-ro5': ['protos', `RIP: distance vector (I), UDP (II). OSPF: link state (IV), straight on IP, so not (III)
**I, II and IV only**`],
  'cn-ro6': ['dv', `P first: Q believes P’s old way, a loop
Q first: P hears that the way is gone, no loop
1 / 2 = **0.5**`],
  'cn-ro7': ['dv', `N2 says (1, 0, 6, 7, 3), N4 says (8, 7, 2, 0, 4). Both links cost 2
N1: min(2 + 1, 2 + 8) = 3. N2: 2. N4: 2
N5: min(2 + 3, 2 + 4) = 5
**(3, 2, 0, 2, 5)**`],
  'cn-ro8': ['ls', `All link ends: 2 · 7 = 14
Each router but the first leaves out one link: 4
14 − 4 = **10** copies`],
  'cn-ro9': ['dv ls', `Distance vector: **only to neighbours**. Link state: **the same map for all**
RIP: **16 hops mean “cannot be reached”**`],
  'cn-ro-m1': ['dv', `A: 3 + 5 = 8. B: 1 + 9 = 10. C: 6 + 1 = 7
Smallest: **7**`],
  'cn-ro-m2': ['dij', `S 0, A 2, B 2 + 1 = 3, C 3 + 2 = 5
D: min(3 + 6, 5 + 1) = **6**`],
  'cn-ro-m3': ['dv', `A router believes its neighbours and does not know their way
**Distance vector**`],
  'cn-ro-m4': ['dv', `“Do not come back to me for this”
**That it is infinitely far**`],
  'cn-ro-g1': ['dij', `W 0, Q 2, P 2 + 1 = 3, R 3 + 5 = 8, S 8 + 2 = 10
T: min(8 + 6, 10 + 3) = **13**`],
  'cn-ro-g2': ['dij', `In the order of the distances: W 0, Q 2, P 3, R 8, S 10, T 13
T is number **6**`],
  'cn-ro-g3': ['ls', `Each link is listed by both ends
2 · 9 = **18**`],
  'cn-ro-g4': ['dv', `In RIP 16 is infinity
**When it reaches 16, which RIP takes as unreachable**`],
  'cn-route-x1': ['dv', `Link costs A 2, B 5, C 3. Add and take the smallest
B: 2 + 4, 5 + 0, 3 + 1 → **4 over C**
D: 2 + 9, 5 + 3, 3 + 2 → **5 over C**
F: 2 + 3, 5 + 6, 3 + 9 → **5 over A**`],
  'cn-route-x2': ['dij', `x 1, y 1 + 1 = 2 over x, v 2 directly
w: 2 + 1 = 3 over y, z: 2 + 2 = 4 over y
Over x: x, y, w, z: **4**`],
  'cn-route-x3': ['dv', `**Good news is fast, bad news may be slow** (count to infinity)
Split horizon: **no route back to the neighbour it came from**`],
  'cn-route-x4': ['hier', `√2500 = 50 regions with 50 routers each
50 + 49 = **99** entries`],
  'cn-route-x5': ['protos', `**RIP: distance vector, UDP**
**BGP: between autonomous systems, TCP**`],
  /* IP */
  'cn-ad1': ['hosts', `2^{32 − 26} − 2 = 64 − 2 = **62**`],
  'cn-ad2': ['arp', `Every router takes 1 away, and at 0 the packet is dropped
**Time to live**`],
  'cn-ad3': ['frag', `M = 0 and offset not 0: the last fragment
Header 10 · 4 = 40, data 400 − 40 = 360 bytes
First byte 300 · 8 = 2400, last byte 2400 + 360 − 1 = 2759
**Last fragment, 2400 and 2759**`],
  'cn-ad4': ['frag', `Data 4404 − 20 = 4384, per fragment 1480: 1480 + 1480 + 1424
Third = last: MF 0, length 1424 + 20 = 1444
Offset 2960 / 8 = 370
**MF 0, length 1444, offset 370**`],
  'cn-ad5': ['frag', `8 · ⌊580 / 8⌋ = 576 bytes per fragment
Third one starts at 2 · 576 = 1152
1152 / 8 = **144**`],
  'cn-ad6': ['frag', `Data for IP: 8880 + 8 = 8888, per fragment 1480
6 · 1480 = 8880, 8 bytes are left: 7 fragments
Last offset: 8880 / 8 = 1110
**7 and 1110**`],
  'cn-ad7': ['block', `/27: 2^{5} = 32. 144 lies in 128 to 159
Broadcast 159, last host 159 − 1 = **158**`],
  'cn-ad8': ['block', `.113 and .91. Mask 224: blocks of 32: 96 to 127 and 64 to 95, different
Mask 192: both in 64 to 127, and 128 and 0 are larger still
**255.255.255.224** must not be used`],
  'cn-ad9': ['block', `/20: third byte 128 to 143. Half = /21, a quarter = /22
A: 136 to 143, B: 128 to 131: no overlap
**245.248.136.0/21 and 245.248.128.0/22**`],
  'cn-ad10': ['nat', `**Source address**, and so **header checksum**
The destination stays`],
  'cn-ad11': ['frag', `MTU 1020: 1000 bytes, 4000 / 1000 = 4 pieces
MTU 520: 8 · ⌊500 / 8⌋ = 496. 1000 = 496 + 496 + 8: 3 pieces each
4 · 3 = **12**`],
  'cn-ad12': ['super', `4 = 2^{2} networks: /(24 − 2) = /22
4 is a multiple of 4: **200.1.4.0/22**`],
  'cn-ad-m1': ['hosts', `2^{32 − 21} − 2 = 2048 − 2 = **2046**`],
  'cn-ad-m2': ['block', `/20: 4 free bits in the third byte: 2^{4} = 16
45 lies in 32 to 47: **47**`],
  'cn-ad-m3': ['frag', `Data 1980, per fragment 600
600 + 600 + 600 + 180: the last starts at 1800
1800 / 8 = **225**`],
  'cn-ad-m4': ['arp', `Other network: the next hop is the router
**Its default router’s**`],
  'cn-ad-g1': ['vlsm', `100 → 128, 50 → 64, 25 → 32, 25 → 32
They start at 0, 128, 192, 192 + 32 = **224**`],
  'cn-ad-g2': ['lpm', `10.1.130.5: /8 fits, /16 fits, /17 fits (128 to 255)
/24 (10.1.200) does not fit
Longest: /17: interface **3**`],
  'cn-ad-g3': ['arp', `TTL reaches 0 at each router in turn
**ICMP time exceeded**`],
  'cn-ad-g4': ['arp', `Discover, offer, request, acknowledge: **4**`],
  'cn-ip-x1': ['vlsm', `60 → 64, 30 → 32, 12 → 16, 2 → 4
They start at 0, 64, 96, 112
Third block 96 to 96 + 16 − 1 = **111**`],
  'cn-ip-x2': ['lpm block', `/14: 60 to 63. /15: 62 to 63. /17: 63.128 to 63.255. /20: 63.160 to 63.175
145.63.170.9 fits all, longest /20: **d**
145.62.200.7: longest /15: **b**. 145.64.1.1 fits only the default: **e**`],
  'cn-ip-x3': ['frag', `Data 4980: 1480 + 1480 + 1480 + 540
MTU 700: 8 · ⌊680 / 8⌋ = 680. 1480 = 680 + 680 + 120: 3 pieces. 540: 1 piece
3 · 3 + 1 = **10**`],
  'cn-ip-x4': ['super', `Four /22 blocks = 2^{2}
22 − 2 = **20**`],
  'cn-ip-x5': ['block', `/20: blocks of 16: 77 lies in 64 to 79. Broadcast 79.255, last host 79.254
From 77.201 to 77.255: 55. 78.0 to 79.254: 256 + 255 = 511
55 + 511 = **566**`],
  'cn-ip-x6': ['arp nat', `**ARP asks all and gets one answer**
**NAT tells inside hosts apart by port numbers**`],
  /* transport */
  'cn-tc1': ['udp', `Only ports: **Find the right program with a port number**`],
  'cn-tc2': ['sw', `T_{t} = 1, T_{p} = 2
1 / (1 + 2 · 2) = 0.2 = **20** percent`],
  'cn-tc3': ['sw', `η ≥ 1/2 means T_{t} ≥ 2T_{p} = 2 · 20 = 40 ms
40 · 64 = 2560 bits
2560 / 8 = **320** bytes`],
  'cn-tc4': ['win seqb', `T_{t} = 8192 / 1500 = 5.46 ms, 1 + 2 · 50 / 5.46 = 19.3
W ≥ 0.6 · 19.3 = 11.6, so W = 12
2 · 12 = 24 ≤ 2^{5}: **5** bits`],
  'cn-tc5': ['sw', `Frame 8000 / 80 = 100 ms, ACK 800 / 8 = 100 ms
One round: 100 + 100 + 2 · 100 = 400 ms
1000 / 0.4 = **2500** bytes per second`],
  'cn-tc6': ['win seqb', `T_{t} = 8192 / 128 = 64 ms
1 + 2 · 150 / 64 = 5.69, so W = 6
2 · 6 = 12 ≤ 2^{4}: **4** bits`],
  'cn-tc7': ['wrap', `2^{32} · 8 / 10^{9} = 34.36 s
Nearest whole number: **34** s`],
  'cn-tc8': ['tcps', `FIN sent, ACK for it is here
**FIN-WAIT-2**`],
  'cn-tc9': ['tcpn rwnd', `(I) The next number is m + length of the data: false
(III) The window changes with the free buffer: false
(II) and (IV) are right. **I and III only**`],
  'cn-tc10': ['rwnd', `8000 − (6000 − 2500) = 8000 − 3500 = **4500** bytes`],
  'cn-tc11': ['gbn', `10 frames once
Frame 5 is lost, 5, 6, 7, 8 were out: 4 again
10 + 4 = **14**`],
  'cn-tc-m1': ['win', `a = 10 / 1 = 10, 1 + 2 · 10 = 21
7 / 21 = 0.3333: **33.33** percent`],
  'cn-tc-m2': ['seqb', `2 · 12 = 24
2^{4} = 16 is too small, 2^{5} = 32 is enough: **5** bits`],
  'cn-tc-m3': ['tcpn', `SYN uses 1000, data starts at 1001
1001 + 300 + 400 = **1701**`],
  'cn-tc-m4': ['udp', `UDP has ports, length and checksum
**Sequence number** is only in TCP`],
  'cn-tc-g1': ['win', `T_{t} = 8000 / 2000 = 4 ms
(4 + 2 · 18) / 4 = 40 / 4 = **10** frames`],
  'cn-tc-g2': ['seqb', `2 · 20 = 40
2^{5} = 32 is too small, 2^{6} = 64 is enough: **6** bits`],
  'cn-tc-g3': ['tcpn', `The SYN uses one number
5000 + 1 = **5001**`],
  'cn-tc-g4': ['rtput', `65536 · 8 / 0.1 = 5242880 bits per second
= **5.24** Mbps`],
  'cn-tcp-x1': ['tcpn', `After the first: next byte 290
The third comes too early: still 290
After the second all is there: 370 + 80 = 450
290 + 290 + 450 = **1030**`],
  'cn-tcp-x2': ['win seqb', `T_{t} = 8000 / 8000 = 1 ms
W = (1 + 2 · 14.5) / 1 = 30
2 · 30 = 60 ≤ 2^{6}: **6** bits`],
  'cn-tcp-x3': ['gbn', `Go-Back-N: 1 2 3 4 5✗ 6 7 | 5 6 7✗ 8 9 | 7 8 9✗ | 9: 7 + 5 + 3 + 1 = 16
Selective repeat: 9 frames, and the 5th and 10th try are lost: 9 + 2 = 11
16 − 11 = **5**`],
  'cn-tcp-x4': ['tcpn rwnd', `**SYN uses one number**
Connection = **both addresses and both ports**
The side that closes first waits in **TIME_WAIT**
Window field = **free bytes at the receiver**`],
  'cn-tcp-x5': ['wrap', `10^{10} / 8 · 60 = 7.5 · 10^{10} bytes
2^{36} ≈ 6.87 · 10^{10} is too small, 2^{37} is enough
**37** bits`],
  'cn-tcp-x6': ['rtt', `S = 120: Dev = 0.75 · 10 + 0.25 · 20 = 12.5, Est = 0.875 · 100 + 0.125 · 120 = 102.5
S = 90: Dev = 0.75 · 12.5 + 0.25 · 12.5 = 12.5, Est = 0.875 · 102.5 + 0.125 · 90 = 100.9375
100.9375 + 4 · 12.5 = **150.94** ms`],
  /* congestion */
  'cn-co1': ['loss', `Timeout: **Set it to 1 MSS**`],
  'cn-co2': ['rwnd', `min(10, 6) = **6** KB`],
  'cn-co3': ['slow loss', `1 to 5: 2, 4, 8, 9, 10
Timeout: ssthresh = 10 / 2 = 5, start again with 2
6 to 10: 2, 4, 5, 6, 7
**7 MSS**`],
  'cn-co4': ['slow', `60 / 6 = 10 round trips, MSS = 2 KB
2, 4, 8, 16, 32: 4 trips
6 more trips: 32 + 6 · 2 = **44** KB (below 50)`],
  'cn-co5': ['slow', `+ 1 MSS for each ACK, so · 2 for each round trip
**Only IV**`],
  'cn-co6': ['slow loss', `ssthresh = 32 / 2 = 16 KB
2, 4, 8, 16: 3 trips. 16 to 32 in steps of 2: 16 / 2 = 8 trips
(3 + 8) · 100 = **1100** ms`],
  'cn-co7': ['slow', `1, 2, 4, 8, 9, 10
1 + 2 + 4 + 8 + 9 + 10 = **34** segments`],
  'cn-co8': ['rtt', `7/8 · 80 + 1/8 · 120
70 + 15 = **85** ms`],
  'cn-co9': ['loss slow', `ssthresh = 24 / 2 = 12: **ssthresh becomes 12 MSS**
Fast retransmit: **at once, without the timeout**
cwnd goes on from 12, **+ 1 MSS per round trip**`],
  'cn-co-m1': ['slow', `1, 2, 4, 8, 16, 32
Round trip **6**`],
  'cn-co-m2': ['loss', `40 / 2 = **20** MSS`],
  'cn-co-m3': ['loss', `Three equal ACKs: half
30 / 2 = **15** MSS`],
  'cn-co-m4': ['rtt', `100 + 4 · 10 = **140** ms`],
  'cn-co-g1': ['slow loss', `1, 2, 4, 8, 9, 10, 11, 12: timeout at 12
ssthresh = 12 / 2 = 6
1, 2, 4, 6, 7: round trip 13 has **7** MSS`],
  'cn-co-g2': ['saw', `(20 + 40) / 2 = 30 segments
30 · 1460 · 8 / 0.05 = 7008000 bits per second
= **7.01** Mbps`],
  'cn-co-g3': ['loss', `Equal ACKs: half. Timer: 1
**Y starts again from cwnd = 1, X goes on from half its window**`],
  'cn-co-g4': ['slow', `1, 2, 4, 8, 16: 4 RTT
16 to 24 in steps of 1: 8 RTT
(4 + 8) · 10 = **120** ms`],
  'cn-cong-x1': ['slow loss', `1 to 8: 1, 2, 4, 8, 9, 10, 11, 12
ssthresh = 12 / 2 = 6
9 to 13: 1, 2, 4, 6, 7. **7** MSS`],
  'cn-cong-x2': ['loss', `24 / 2 = 12
Reno, three equal ACKs: **12 MSS**. Tahoe: **1 MSS**
**ssthresh = 12 MSS in all cases**`],
  'cn-cong-x3': ['slow rwnd', `Each round min(cwnd, 24): 1, 2, 4, 8, 16, 24, 24, rest
1 + 2 + 4 + 8 + 16 + 24 + 24 = 79, rest 100 − 79 = 21: 8 rounds
8 · 50 = **400** ms`],
  'cn-cong-x4': ['saw', `(20 + 40) / 2 = 30 segments
30 · 1500 · 8 / 0.1 = 3600000 bits per second
= **3.6** Mbps`],
  'cn-cong-x5': ['slow loss', `Both gain the same and both halve: **the shares become equal**
Each connection gets one share: **10 connections get 10 shares**`],
  /* applications */
  'cn-we1': ['dns', `**It turns names into IP addresses**`],
  'cn-we2': ['appl', `Every byte must arrive, in order: **TCP**`],
  'cn-we3': ['sock', `connect is active, bind gives the port
Passive: **listen**`],
  'cn-we4': ['sock', `Number, switch on, pick up, hear
**bind, listen, accept, recv**`],
  'cn-we5': ['dns http', `Name → address, then connect, then ask
**DNS query, TCP SYN, HTTP GET request**`],
  'cn-we6': ['http', `One connection for each object: page + 5 images
1 + 5 = **6**`],
  'cn-we7': ['dns', `Root, .in, org.in, gate.org.in: one pair each
**4** pairs`],
  'cn-we8': ['http', `New connections, 5 parallel: 3 + 2 (page) + 2 + 2 (two rounds of five) = 9: **9 RTTs**
One connection with pipelining: 3 + 1 + 1 + 1 = 6: **6 RTTs**`],
  'cn-we9': ['sock', `3 clients and 1 listening socket
3 + 1 = **4**`],
  'cn-we10': ['http', `1 to connect, 1 for each of 5 objects: 1 + 5 = 6 RTT
6 · 50 = **300** ms`],
  'cn-we-m1': ['mail', `Sending: **SMTP**`],
  'cn-we-m2': ['appl', `One connection for commands, one for data: **FTP**`],
  'cn-we-m3': ['http', `4 objects, 2 RTT each: 4 · 2 = 8 RTT
8 · 20 = **160** ms`],
  'cn-we-m4': ['dns', `One short question, one short answer: **UDP**`],
  'cn-we-g1': ['mail', `Laptop → server → server: sending. Phone: fetching, and the mail stays
**SMTP, SMTP, IMAP**`],
  'cn-we-g2': ['http', `1 to connect, 1 for the page, 1 for all images
3 · 30 = **90** ms`],
  'cn-we-g3': ['sock', `UDP has no connections: **1** socket`],
  'cn-we-g4': ['appl', `Whole mails and files must arrive: **SMTP** and **FTP**
A normal DNS lookup uses UDP`],
  'cn-web-x1': ['http dns', `DNS: 2 · 30 = 60 ms
Page: 2 RTT. 10 images with 5 connections: 2 rounds of 2 RTT: 4 RTT
60 + (2 + 4) · 80 = **540** ms`],
  'cn-web-x2': ['dns', `Iterative: **the local server asks one after another**
**MX** names the mail server, **a cache may be old**
**Mostly UDP, sometimes TCP**`],
  'cn-web-x3': ['sock', `**Server: socket, bind, listen, accept, recv, send, close**
**Client: socket, connect, send, recv, close**, and a client **may bind, too**`],
  'cn-web-x4': ['mail appl', `**SMTP** from server to server
**POP3 or IMAP** to fetch
**HTTP is stateless**, cookies help`],
  'cn-web-x5': ['cache', `Allowed: 0.5 · 15 = 7.5 Mbps, without cache 12 · 1 = 12 Mbps
(1 − h) · 12 = 7.5, so 1 − h = 0.625
h = **0.375**`],
  /* island exam */
  'cn-b1': ['sf', `N = 4, P = 10, T_{t} = 2, T_{p} = 1
(4 + 10 − 1) · 2 + 4 · 1 = 26 + 4 = **30** ms`],
  'cn-b2': ['win seqb', `W = 1 + 2 · 12 = 25
2 · 25 = 50 ≤ 2^{6}: **6** bits`],
  'cn-b3': ['crc', `The word must leave the remainder 0
1100010 divided by 1011: 1100010 → 111010 → 10110 → 0
**1100010**`],
  'cn-b4': ['block', `/20: blocks of 16 in the third byte
100 lies in 96 to 111: **172.20.96.0**`],
  'cn-b5': ['slow loss', `ssthresh = 24 / 2 = 12
1, 2, 4, 8, 12: 4 trips. 12 to 20: 8 trips
4 + 8 = **12**`],
  'cn-b6': ['frag', `Data 2480, per fragment 800
800 + 800 + 800 + 80: the last starts at 2400
2400 / 8 = **300**`],
  'cn-b7': ['csma', `T_{p} = 200 / (2 · 10^{8}) s = 1 µs
2 · 1 · 1000 = 2000 bits
2000 / 8 = **250** bytes`],
  'cn-b8': ['frag http', `**Fragments meet again only at the destination**
**A non-persistent connection carries one object**`],
};
module.exports = { rules, how };
