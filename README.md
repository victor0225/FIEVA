# FIEVA

시각·청각장애인을 위한 초기 화재 대피 시스템

불이 나면 스마트폰이 화면, 음성, 진동으로 알리고, 불이 난 곳을 피해 가장 가까운 비상구까지 안내합니다. GPS가 잘 잡히지 않는 건물 안에서 천장의 비콘 신호로 위치를 추정합니다.

한국공학대학교 졸업작품 (2025.03 ~ 2026.08) · 4인 팀

<img src="docs/user-app-route.png" width="260" alt="사용자 앱: 현재 위치에서 비상구까지 가는 경로와 남은 거리">

## 동작 순서

1. 화재 감지 신호를 받은 비콘(ESP32)이 주변 비콘에 차례로 알립니다.
2. 메인 노드가 화재 위치를 서버(Firebase)에 올립니다.
3. 비콘은 LED로 대피 방향을 표시하고 블루투스 신호를 보냅니다.
4. 사용자 앱이 비콘 신호와 걸음 센서로 위치를 추정하고, 불을 피하는 경로를 안내합니다.
5. 관리자 앱에서 아직 대피하지 못한 사용자의 위치를 확인합니다.

앱이 없는 사람도 LED를 보고 대피할 수 있습니다.

## 구성

| 폴더 | 내용 |
|---|---|
| `user-app` | 사용자 앱. 위치 추정, 대피 경로, 음성·진동 안내 |
| `admin-app` | 관리자 앱. 화재 시험, 비콘 점검, 사용자 위치 확인 |
| `esp32/Main` | 메인 노드. 화재 신호를 모아 서버에 전달 |
| `esp32/BeaconUnified` | 복도 비콘 12개(B01~B12)가 같이 쓰는 코드 |
| `esp32/H` | 방 안에 두는 비콘 |
| `firebase` | DB 규칙, 화재 알림 함수, 초기 데이터 |

## 기술

- **앱**: Flutter, FCM(푸시 알림), TTS(음성 안내)
- **위치 추정**: 비콘 신호 세기(RSSI) 70% + 걸음 센서(PDR) 30%
- **장치**: ESP32, ESP-NOW(비콘 간 통신), BLE, WS2812 LED
- **서버**: Firebase Firestore, Cloud Functions

## 실행

먼저 본인의 Firebase 프로젝트가 필요합니다.

**앱** (Android, Dart 3.10.7 이상. `admin-app`도 같습니다)

```bash
cd user-app
flutterfire configure    # Firebase 연결 파일 생성
flutter pub get
flutter run
```

**ESP32** (Arduino IDE, ESP32 보드 패키지 3.x, Adafruit NeoPixel)

1. `esp32/Main/secrets.example.h`를 `secrets.h`로 복사하고 Wi-Fi와 Firebase 값을 채웁니다.
2. 코드 위쪽의 MAC 주소를 사용할 보드의 주소로 바꿉니다.
3. 비콘과 H는 Partition Scheme을 `Huge APP`으로 설정해 업로드합니다.
4. 비콘은 시리얼 모니터(115200)에서 `set B01`처럼 번호를 정합니다.

## 주의

연구용 시제품이며 실제 소방 설비를 대신하지 않습니다.

화재 지점은 한 곳만 피할 수 있습니다. 화재 위치를 알 수 없거나 서버에 잘못된 위치가 들어오면, 실제 화재 지점을 지나는 경로를 안내할 수 있습니다.

`firebase/firestore.rules`는 시연용이라 누구나 화재 상태를 바꿀 수 있습니다. 실제로 쓰려면 권한을 제한해야 합니다.
