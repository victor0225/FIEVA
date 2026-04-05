const { onDocumentUpdated } = require("firebase-functions/v2/firestore");
const { setGlobalOptions } = require("firebase-functions/v2");
const admin = require("firebase-admin");

admin.initializeApp();

// 리전(Region) 설정 (기본값인 미국이 아닌 서울 등 특정 지역을 쓰고 싶을 때 사용)
setGlobalOptions({ region: "us-central1" });

exports.sendFireAlert = onDocumentUpdated("status/fire_system", async (event) => {
    // 변경된 데이터 가져오기
    const newValue = event.data.after.data();
    const previousValue = event.data.before.data();

    // is_fire가 false에서 true로 바뀔 때만 알림 전송
    if (newValue.is_fire === true && previousValue.is_fire === false) {
        const payload = {
            notification: {
                title: "🚨 긴급 화재 발생!",
                body: "현재 건물 내 화재가 감지되었습니다. 대피 안내를 시작하시겠습니까?",
            },
            data: {
                is_fire: "true", // 앱에서 인식할 데이터 키값
            },
            topic: "fire_alerts", // 모든 사용자가 구독 중인 토픽
        };

        try {
            const response = await admin.messaging().send(payload);
            console.log("알림 전송 성공:", response);
            return null;
        } catch (error) {
            console.error("알림 전송 실패:", error);
            return null;
        }
    }
    return null;
});