// Kinesis — Kinesis Data Streams / Amazon Data Firehose / Managed Service for Apache Flink. Schema: xem data/README.md
SAA.add("service", {
  "id": "kinesis",
  "name": "Kinesis",
  "fullName": "Kinesis Data Streams / Amazon Data Firehose / Managed Service for Apache Flink",
  "priority": 2,
  "summary": "Thu thập và xử lý dữ liệu streaming real-time như clickstream, log, IoT.",
  "sections": [
    {
      "title": "Kinesis Data Streams: shard và capacity",
      "items": [
        {
          "label": "Kinesis Data Streams",
          "text": "real-time, chia theo shard (mode provisioned hoặc on-demand), giữ dữ liệu 24 giờ đến 365 ngày, <b>đọc lại (replay)</b> được, nhiều consumer; giữ thứ tự theo partition key."
        },
        {
          "label": "KDS khác SQS/SNS",
          "text": "SQS mỗi message chỉ một consumer xử lý rồi xóa, không replay; SNS push rồi không lưu. KDS giữ dữ liệu, nhiều ứng dụng cùng đọc và đọc lại được, nên là nền tảng stream cho real-time analytics."
        },
        {
          "label": "KDS capacity mode",
          "list": [
            "<b>Provisioned</b> → tự chọn số shard, tự scale (UpdateShardCount).",
            "<b>On-demand</b> → AWS tự quản lý shard, tự chịu tới khoảng <b>gấp đôi mức ghi cao nhất trong 30 ngày trước</b>, trả theo GB. Hợp traffic đột biến, khó đoán."
          ]
        },
        {
          "label": "Giới hạn shard",
          "text": "ghi 1 MB/s hoặc 1.000 record/s; đọc 2 MB/s. Vượt mức → <b>ProvisionedThroughputExceededException</b>. Cách xử lý:",
          "list": [
            "Producer gửi lẻ từng record → gom bằng <b>PutRecords</b> (tối đa 500 record mỗi call) hoặc <b>KPL aggregation</b>, rẻ hơn thêm shard.",
            "<b>Hot shard</b> (partition key phân bố lệch, dồn tải vào một shard) → đổi sang partition key phân tán đều.",
            "Exponential backoff chỉ là retry, không tăng capacity."
          ]
        }
      ]
    },
    {
      "title": "Đọc dữ liệu từ KDS",
      "items": [
        {
          "label": "Số consumer song song",
          "text": "Số consumer xử lý song song trong một ứng dụng bị giới hạn bởi số shard (mỗi shard một consumer), khác với SQS FIFO có thể có rất nhiều message group."
        },
        {
          "label": "Enhanced Fan-Out",
          "text": "mặc định 2 MB/s mỗi shard <b>chia chung</b> cho mọi consumer (GetRecords, polling). Bật Enhanced Fan-Out → mỗi consumer có <b>riêng 2 MB/s mỗi shard</b>, dữ liệu được push qua SubscribeToShard, độ trễ khoảng 70 ms."
        },
        {
          "label": "Lambda đọc KDS",
          "text": "event source mapping đọc theo <b>batch</b> từng shard; batch lỗi thì Lambda <b>retry</b> cả batch (giữ thứ tự trong shard) tới khi thành công hoặc record hết hạn, cấu hình được bisect batch, số lần retry tối đa, on-failure destination. Dữ liệu vẫn nằm trong stream nên consumer lỗi không làm mất dữ liệu."
        }
      ]
    },
    {
      "title": "Firehose, Flink và các dịch vụ stream khác",
      "items": [
        {
          "label": "Amazon Data Firehose",
          "text": "<b>Amazon Data Firehose</b> (trước là Kinesis Data Firehose):",
          "list": [
            "Xử lý <b>near real-time</b> (có buffer), hoàn toàn managed; có thể biến đổi dữ liệu bằng Lambda.",
            "Đích: S3, Redshift, OpenSearch, Splunk, HTTP endpoint. Firehose <b>không ghi trực tiếp vào DynamoDB</b>.",
            "Mỗi Firehose stream giao tới <b>một destination</b>, không có consumer app tùy chỉnh đọc từ nó."
          ]
        },
        {
          "label": "Managed Service for Apache Flink",
          "text": "<b>Managed Service for Apache Flink</b> (tên cũ <b>Kinesis Data Analytics</b>, đề vẫn hay dùng): phân tích stream real-time bằng SQL/Flink, streaming ETL, tạo metric liên tục."
        },
        {"label": "Kinesis Video Streams", "text": "stream video."},
        {"label": "Amazon MSK", "text": "Apache Kafka được quản lý (lựa chọn thay thế)."}
      ]
    }
  ],
  "tips": [
    {
      "q": "Consumer tùy chỉnh (“custom applications process/analyze streaming data”), cần đọc lại dữ liệu",
      "a": "<b>Kinesis Data Streams</b>. Loại Firehose, SNS/SQS."
    },
    {
      "q": "Nhiều ứng dụng cùng đọc một stream + Lambda làm sạch rồi ghi DynamoDB",
      "a": "<b>Kinesis Data Streams</b>. Loại Firehose, batch file lên S3."
    },
    {
      "q": "Dữ liệu real-time vào analytics, chịu tải tăng, cần retry",
      "a": "<b>KDS + Lambda hoặc Flink</b>. Loại SQS, SNS."
    },
    {
      "q": "Clickstream xử lý real-time, spike khó đoán, serverless",
      "a": "<b>KDS on-demand + Lambda</b>. Loại Firehose → S3 → Athena theo lịch, SNS → SQS → Glue, Kafka tự dựng trên EC2."
    },
    {
      "q": "ProvisionedThroughputExceeded do producer gửi lẻ từng record, cần rẻ",
      "a": "<b>batch record (PutRecords / KPL aggregation)</b>; hot shard → <b>đổi partition key</b>. Loại thêm shard, chỉ exponential backoff."
    },
    {
      "q": "Nhiều consumer cùng đọc KDS bị lag",
      "a": "<b>Enhanced Fan-Out</b>. Loại Firehose, SQS."
    },
    {
      "q": "Stream phải xử lý đúng thứ tự, chịu spike, ít vận hành",
      "a": "<b>KDS + Lambda + DynamoDB</b>. Loại EC2 tự poll."
    },
    {"q": "Nạp stream vào S3/Redshift/OpenSearch, ít vận hành nhất", "a": "<b>Firehose</b>."},
    {
      "q": "Clickstream cần phân tích real-time",
      "a": "<b>KDS → Flink (Kinesis Data Analytics) → Firehose → S3</b>. Loại QuickSight, Athena."
    },
    {
      "q": "REST API nhận dữ liệu (vị trí xe, sensor...) rồi phân tích real-time",
      "a": "<b>API Gateway → Kinesis → Managed Service for Apache Flink</b>. Loại Lambda đơn lẻ, Athena, QuickSight."
    },
    {"q": "Công ty đang dùng Kafka", "a": "<b>Amazon MSK</b>."}
  ],
  "compare": [
    {
      "name": "SQS",
      "diff": "Queue giữa các thành phần, mỗi message được một consumer xử lý rồi xóa."
    }
  ]
});
