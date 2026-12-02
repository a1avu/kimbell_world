---
slug: "smart-farmer"
title: "Dreamhack Smart Farmer"
date: 2026-12-02
category: "시스템해킹"
section: "wargame"
tags: ["Dreamhack", "BOF", "little-endian"]
excerpt: "문제를 확인해보면 scanf를 받고 해당하는 값을 `local_38`에 저장한다. 이후 `local_18`의 값이 `0x13371337` 이면 플래그를 뱉는다고 한다."
readingTime: 2
tier: ["bronze4"]
categories: ["Wargame", "#System-Hacking"]
mermaid: true
draft: false
---

## **1. 문제 설명**

![](assets/images/posts/Pasted%20image%2020261203005219.png)

---

## **2. 문제 해결 방법**

![](assets/images/posts/Pasted%20image%2020261203004348.png)

문제를 확인해보면 scanf를 받고 해당하는 값을 `local_38`에 저장한다. 이후 `local_18`의 값이 `0x13371337` 이면 플래그를 뱉는다고 한다. 

??? `local_18`은 입력하는 값이 없는데요?

맞다. bof 문제이다. 

![](assets/images/posts/Pasted%20image%2020261203003815.png)

`local_38` 와 `local_18` 두 변수 간 스택 프레임 오프셋 차이는 `0x20`이다.
0x20 = 32바이트 이기에 32바이트 만큼의 더미값과 뒤에 플래그를 뱉는 조건인 `0x13371337`를 일치 시켜주면 된다.

하지만 여기서 알아야 할 점이 있다. 문제 설명에서 볼 수 있듯이 제공 바이너리는 `Linux x86-64 ELF`이다.

x86-64 CPU가 멀티바이트 정수를 메모리에 저장하는 바이트 배열 순서와 비교 명령어(`cmp`)가 그 메모리를 읽어서 해석하는 방식은 **리틀 엔디안 방식**이다.

따라서 페이로드를 그에 맞게 리틀 엔디안 방식으로 짜준다.

```sh
 python3 -c 'import sys; sys.stdout.write("A"*32 + "\x37\x13\x37\x13")' | ./chall
```

- 이때 직접 32바이트 문자와 리틀엔디언으로 넣는 Hex 값으로는 페이로드가 동작하지 않는다.
- 키보드 직접 입력으로는 `0x13` 같은 제어 문자를 raw 바이트로 보내기 어렵고, 글자를 치면 Hex 값이 아니라 ASCII 문자로 들어가기 때문

![](assets/images/posts/Pasted%20image%2020261203011010.png)


---

## **3. 다음에 써먹을 것**

- python 을 이용해 바이너리에 직접 페이로드 삽입 (키보드 직접 입력으로는 hex값을 쳐도 ASCII로 들어가기 때문)
- cpu에 따른 메모리 읽기 및 저장 방식 (빅엔디안, 리틀 엔디안 방식)
