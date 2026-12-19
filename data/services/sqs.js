// SQS — Amazon Simple Queue Service. Schema: xem data/README.md
SAA.add("service", {
  "id": "sqs",
  "name": "SQS",
  "fullName": "Amazon Simple Queue Service",
  "priority": 3,
  "summary": "Hàng đợi message, dùng để tách rời (decouple) các thành phần và hấp thụ tải tăng đột biến.",
  "sections": [
    {
      "title": "Loại queue: Standard và FIFO",
      "items": [
        {
          "type": "table",
          "label": "Standard vs FIFO",
          "columns": ["Tiêu chí", "Standard", "FIFO"],
          "rows": [
            ["Throughput", "Gần như không giới hạn", "Giới hạn hơn (300 msg/s, 3.000 msg/s khi batch; chế độ high throughput cao hơn)"],
            ["Số lần giao", "Giao <b>ít nhất một lần</b> (có thể trùng)", "Xử lý <b>đúng một lần</b>"],
            ["Thứ tự", "Không đảm bảo", "Đảm bảo thứ tự"],
            ["Tên queue", "—", "Kết thúc bằng .fifo"]
          ]
        },
        {
          "label": "Tính throughput FIFO",
          "text": "giới hạn là <b>300 API call/giây</b>, mỗi call batch tối đa <b>10 message</b>. Throughput = 300 × batch size: batch 2 = 600, batch 4 = 1.200, batch 10 = 3.000 msg/s."
        },
        {
          "label": "MessageGroupId (FIFO)",
          "text": "thứ tự chỉ được giữ trong từng message group; các group khác nhau được nhiều consumer xử lý song song. Chỉ có một group thì xử lý tuần tự."
        },
        {
          "label": "Không đổi được loại queue sau khi tạo",
          "text": "muốn chuyển Standard → FIFO phải tạo queue FIFO mới (hoặc xóa rồi tạo lại). Tên FIFO bắt buộc kết thúc bằng .fifo, hậu tố này tính vào giới hạn 80 ký tự của tên queue."
        }
      ]
    },
    {
      "title": "Vòng đời message",
      "items": [
        {"label": "Thời gian lưu", "text": "Lưu message 1 phút đến <b>14 ngày</b> (mặc định 4 ngày)."},
        {
          "label": "Visibility timeout",
          "list": [
            "Thời gian message bị ẩn khi đang xử lý (mặc định 30 giây, từ 0 giây đến <b>12 giờ</b>).",
            "Consumer phải gọi <b>DeleteMessage</b> sau khi xử lý xong; nếu visibility timeout hết trước đó thì message hiện lại và consumer khác xử lý lần nữa (bị trùng).",
            "Vì vậy visibility timeout phải dài hơn thời gian xử lý; đặt bằng 0 thì gần như chắc chắn xử lý trùng."
          ]
        },
        {
          "label": "Delay queue / message timer",
          "text": "<b>Delay queue</b> trì hoãn việc giao mọi message của queue; <b>message timer</b> trì hoãn từng message. Cả hai tối đa <b>15 phút</b>."
        },
        {"label": "Dead Letter Queue (DLQ)", "text": "chứa message xử lý thất bại nhiều lần."}
      ]
    },
    {
      "title": "Consumer và thiết kế nhiều queue",
      "items": [
        {
          "label": "Consumer kéo message (pull)",
          "text": "Consumer (EC2/ASG/Lambda) kéo message về (pull). SQS không push và không tự gửi notification; scale consumer dựa trên CloudWatch metric của queue (ApproximateNumberOfMessagesVisible, backlog per instance)."
        },
        {
          "label": "Short polling vs Long polling",
          "text": "<b>Short polling</b> (mặc định) trả kết quả ngay, kể cả khi rỗng, nên tốn tiền cho các lần nhận rỗng. <b>Long polling</b> (ReceiveMessageWaitTimeSeconds 1–20 giây) chờ tới khi có message, giảm số lần gọi API rỗng và giảm chi phí."
        },
        {
          "label": "Mỗi tầng xử lý một queue",
          "text": "hai tầng có tốc độ xử lý khác nhau thì dùng hai queue, ASG của từng tầng scale theo số message trong queue của nó. Message nằm trong queue tới khi bị xóa, nên instance bị scale-in giữa chừng thì message hiện lại sau visibility timeout, không mất job."
        },
        {
          "label": "Không có message priority",
          "text": "trong một queue SQS mọi message ngang nhau. Muốn ưu tiên thì tạo <b>mỗi mức ưu tiên một queue</b> (Standard là đủ), consumer poll queue ưu tiên cao trước. FIFO chỉ giữ thứ tự, không tạo ưu tiên; long/short polling chỉ ảnh hưởng cách nhận message, không quyết định thứ tự."
        },
        {
          "label": "Temporary queues",
          "text": "hàng đợi tạm cho mô hình <b>request-response</b>, tạo qua Temporary Queue Client (thư viện Java); nhiều virtual queue dùng chung một queue thật nên ít gọi API, giảm chi phí."
        }
      ]
    }
  ],
  "tips": [
    {"q": "Tách frontend và backend, không mất request khi tải đột biến", "a": "<b>SQS</b>."},
    {"q": "Xử lý đúng thứ tự, không trùng", "a": "<b>SQS FIFO</b>."},
    {
      "q": "FIFO với peak N msg/s",
      "a": "batch nhỏ nhất sao cho <b>300 × batch ≥ N</b> (peak 1.000 → batch 4)."
    },
    {
      "q": "Thứ tự theo từng thiết bị/user, scale consumer theo số thiết bị",
      "a": "<b>SQS FIFO + MessageGroupId = Device ID</b>."
    },
    {
      "q": "Chuyển Standard sang FIFO có batching",
      "a": "<b>tạo queue FIFO mới</b> (tên .fifo, 3.000 msg/s khi batch). Đáp án “convert queue có sẵn” → sai."
    },
    {"q": "Message bị xử lý 2 lần do xử lý lâu", "a": "<b>tăng visibility timeout</b>."},
    {"q": "Message xử lý lỗi liên tục", "a": "<b>DLQ</b>."},
    {
      "q": "Scale worker theo độ dài hàng đợi",
      "a": "<b>ASG Target Tracking theo backlog per instance</b>."
    },
    {
      "q": "Tốn phí vì nhiều lần nhận rỗng",
      "a": "<b>long polling</b>. Loại visibility timeout, message timer."
    },
    {
      "q": "Hai tầng xử lý nhanh/chậm, sợ mất job khi scale-in",
      "a": "<b>mỗi tầng một SQS queue</b>, ASG từng tầng scale theo queue của nó. Loại dùng chung 1 queue, “scale theo notification của SQS”."
    },
    {
      "q": "Ưu tiên message của khách pro/premium",
      "a": "<b>mỗi mức ưu tiên một queue</b>, consumer poll queue ưu tiên cao trước. Loại long/short polling, visibility timeout = 0, FIFO."
    },
    {
      "q": "Request-response qua SQS, rẻ, ít công",
      "a": "<b>temporary queues</b> (Temporary Queue Client)."
    }
  ],
  "compare": [
    {
      "name": "Amazon MQ",
      "diff": "Giữ nguyên giao thức cũ (JMS, AMQP, MQTT) khi chuyển ứng dụng có sẵn. SQS cho ứng dụng mới."
    },
    {"name": "SNS", "diff": "Pub/sub đẩy (push) tới nhiều subscriber, không lưu message."},
    {
      "name": "Kinesis",
      "diff": "Stream dữ liệu real-time, nhiều consumer đọc lại được, giữ thứ tự theo shard."
    }
  ]
});
