// SNS & EventBridge — Amazon Simple Notification Service / Amazon EventBridge. Schema: xem data/README.md
SAA.add("service", {
  "id": "sns-eventbridge",
  "name": "SNS & EventBridge",
  "fullName": "Amazon Simple Notification Service / Amazon EventBridge",
  "priority": 3,
  "summary": "Phát sự kiện tới nhiều nơi nhận: SNS là pub/sub đơn giản; EventBridge là event bus có rule lọc nâng cao.",
  "sections": [
    {
      "title": "SNS: pub/sub và fan-out",
      "items": [
        {
          "label": "SNS",
          "list": [
            "Pub/sub, một topic đẩy tới nhiều subscriber: SQS, Lambda, HTTP(S), email, SMS, mobile push. Subscriber có Data Firehose nhưng không có Kinesis Data Streams.",
            "SNS <b>push</b> ngay rồi thôi, <b>không lưu message</b> để đọc lại, consumer cũng không poll được topic; cần đệm hoặc để consumer tự kéo theo tốc độ riêng thì cho SNS đẩy vào SQS.",
            "SNS tự scale, không cần xin tăng limit hay provision server.",
            "Có <b>message filtering</b> và hỗ trợ FIFO topic (kết hợp với SQS FIFO)."
          ]
        },
        {"label": "Fan-out pattern", "text": "SNS → nhiều SQS queue để mỗi hệ thống xử lý độc lập."}
      ]
    },
    {
      "title": "EventBridge: event bus và lịch chạy",
      "items": [
        {
          "label": "EventBridge",
          "list": [
            "Event bus nhận sự kiện từ dịch vụ AWS, ứng dụng tùy chỉnh, và <b>SaaS partner</b>; rule lọc theo nội dung sự kiện. SNS và SQS <b>không tích hợp sẵn SaaS partner</b>.",
            "Có archive và replay sự kiện; schema registry."
          ]
        },
        {
          "label": "EventBridge Scheduler",
          "text": "<b>EventBridge Scheduler</b> / scheduled rule: chạy theo cron (thay cho cron trên EC2)."
        },
        {
          "label": "Số lần giao và thứ tự",
          "text": "EventBridge giao sự kiện <b>at-least-once</b> (có thể trùng) và <b>không đảm bảo thứ tự</b>. SNS Standard cũng không đảm bảo thứ tự. Cần xử lý đúng một lần (exactly-once) → SQS FIFO."
        }
      ]
    }
  ],
  "tips": [
    {"q": "Một sự kiện gửi tới nhiều hệ thống xử lý song song", "a": "<b>SNS + SQS fan-out</b>."},
    {
      "q": "Cần đệm, hoặc consumer tự kéo message theo tốc độ riêng",
      "a": "<b>SQS</b> (hoặc SNS → SQS). Loại poll SNS topic."
    },
    {
      "q": "SNS → Lambda mất message khi tải cao",
      "a": "<b>xin tăng Lambda concurrency quota</b> (mặc định 1.000/region). Loại tăng limit SNS, provision thêm server."
    },
    {"q": "Phản ứng khi có sự kiện AWS (EC2 đổi trạng thái...)", "a": "<b>EventBridge rule</b>."},
    {
      "q": "Nhận sự kiện từ SaaS bên thứ ba, hoặc decouple bất đồng bộ SaaS với app nội bộ",
      "a": "<b>EventBridge</b>. Loại SNS, SQS, ELB."
    },
    {"q": "Chạy Lambda định kỳ", "a": "<b>EventBridge scheduled rule</b> / Scheduler."},
    {"q": "Yêu cầu xử lý đúng một lần (exactly-once)", "a": "<b>SQS FIFO</b>. Loại EventBridge."}
  ],
  "compare": [
    {
      "name": "SQS",
      "diff": "Một queue cho consumer kéo về; message được lưu tới khi xử lý xong."
    },
    {
      "name": "SNS vs EventBridge",
      "diff": "Cả hai pub/sub theo sự kiện. Chỉ <b>EventBridge</b> tích hợp sẵn <b>SaaS partner</b>, nhận event từ rất nhiều dịch vụ AWS, rule lọc trên toàn bộ JSON event."
    }
  ]
});
