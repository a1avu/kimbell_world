---
slug: "flag-shop"
title: "Dreamhack Flag Shop"
date: 2026-12-16
category: "시스템해킹"
section: "wargame"
tags: ["Dreamhack", "pwntools"]
excerpt: "문제를 확인해보면 25초 안에 랜덤으로 나오는 flag를 맞추면 된다고한다. -> 얘 역시 간단하게 pwntools를 연습해 볼 수 있는 문제이다."
readingTime: 3
tier: ["bronze2"]
categories: ["Wargame", "#System-Hacking"]
mermaid: true
draft: false
---

## **1. 문제 설명**

![](assets/images/posts/Pasted%20image%2020261216000006.png)

---

## **2. 문제 해결 방법**

![](assets/images/posts/Pasted%20image%2020261216000032.png)

문제를 확인해보면 25초 안에 랜덤으로 나오는 flag를 맞추면 된다고한다.
-> 얘 역시 간단하게 pwntools를 연습해 볼 수 있는 문제이다.

근데 이제 좀 생각해봐야했던건 단어를 기준으로 `recvuntil()`을 잡는데 앞에 flag라는 문자가 두번이나 나와서 저걸 어떻게 처리해야하지 하고 고민을 하긴 했다... 
![](assets/images/posts/Pasted%20image%2020261216000355.png)


따라서 아래와 같은 pwntools을 이용한 python 코드로 다음과 같이 해볼 수 있음.
```python
from pwn import *
# 바이너리 대신 python3 인터프리터로 대상 스크립트 실행
p = process(['python3', 'prob.py'])

# remote의 경우 아래처럼 하면 됨
# p = remote("host3.dreamhack.games", 21182)

# 앞에 나오는 flag 두번 처리하기 (굉장히 간단.)
p.recvuntil(b'flag')
p.recvuntil(b'flag')
print("\n\n\n")

for i in range(50):
    data = p.recvuntil(b'> ', drop=True)
    print(f"round: ${i+1}")
    for line in data.strip().split(b'\n'):
        print(line)
        if b'flag' in line:
            idx = line.split(b'. ')[0] # 해당 줄의 번호(예: b'9') 추출
            print(idx)
            p.sendline(idx)
            break

print(p.recvall().decode())
```
-> 한줄씩 받아와서 해당 원하는 단어 있는 line에 선택하는 방법
```python
for line in data.strip().split(b'\n'):
        if b'flag' in line:
	        idx = line.split(b'. ')[0]
```


---

## **3. 다음에 써먹을 것**

- 원하는 곳까지 도달하고, 원하는 위치 선택하는 방법 (손 코딩 안한지 하도 오래돼서 그냥 코딩 능력이 사라진 느낌임)
- `p = process(['python3', 'prob.py'])` -> 파이썬 인터프리터 지정하는 방법
