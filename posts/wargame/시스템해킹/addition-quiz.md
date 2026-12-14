---
slug: "addition-quiz"
title: "Dreamhack Addition Quiz"
date: 2026-12-15
category: "시스템해킹"
section: "wargame"
tags: ["Dreamhack", "pwntools"]
excerpt: "문제 확인 시에 rand 값의 + 값을 50번 맞추면 플래그를 뱉는다고 한다."
readingTime: 2
tier: ["bronze2"]
categories: ["Wargame", "#System-Hacking"]
mermaid: true
draft: false
---

## **1. 문제 설명**

![](assets/images/posts/Pasted%20image%2020261215000225.png)

---

## **2. 문제 해결 방법**

![](assets/images/posts/Pasted%20image%2020261215000245.png)

문제 확인 시에 rand 값의 + 값을 50번 맞추면 플래그를 뱉는다고 한다.

간단하게 pwntools를 연습해 볼 수 있는 문제이다.

사실 위에 플래그를 읽고 flag 포인터에 이를 저장하는게 있어서 저기도 읽어볼 수 있을까 싶었는데,,, 
-> scanf("%d", &input)은 아무리 긴 문자열을 보내도 int 4byte만 파싱하기에 bof 발생 x

따라서 아래와 같은 pwntools을 이용한 python 코드로 다음과 같이 해볼 수 있음.
```python
from pwn import *

p = remote("host3.dreamhack.games", 19842)

for i in range(50):
        data = p.recvuntil(b'=')[:-1]
        print(data)
        nums = data.split(b'+')
        ans = int(nums[0]) + int(nums[1])
        p.recvuntil(b'?\n')
        p.sendline(str(ans).encode())

# 50번 통과 후 "Nice!"와 flag 출력 받기
print(p.recvall().decode())
```

![](assets/images/posts/Pasted%20image%2020261215001827.png)

---

## **3. 다음에 써먹을 것**

- simple is the best :  쉽게 더하기만 하는게 낫냐 vs bof하는게 낫냐,,, 닥전입니다.
- pwntools
