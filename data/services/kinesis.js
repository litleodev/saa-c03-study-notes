// Kinesis — Kinesis Data Streams / Amazon Data Firehose / Managed Service for Apache Flink. Schema: xem data/README.md
SAA.add("service", {
  "id": "kinesis",
  "name": "Kinesis",
  "fullName": "Kinesis Data Streams / Amazon Data Firehose / Managed Service for Apache Flink",
  "priority": 2,
  "summary": "Nhóm dịch vụ thu thập, lưu và xử lý dữ liệu streaming (dữ liệu sinh ra liên tục như clickstream, log, dữ liệu IoT) gần như ngay khi nó phát sinh: Kinesis Data Streams giữ luồng dữ liệu cho nhiều ứng dụng đọc, Data Firehose nạp dữ liệu vào kho lưu trữ, Managed Service for Apache Flink phân tích trên luồng.",
  "sections": [
    {
      "title": "Streaming và các khái niệm nền",
      "items": [
        {
          "label": "Streaming data",
          "text": "Dữ liệu <b>sinh ra liên tục, không có điểm kết thúc</b>, từ nhiều nguồn, mỗi bản ghi thường nhỏ. Ví dụ: <b>clickstream</b> (chuỗi thao tác click của người dùng trên web), log ứng dụng, dữ liệu cảm biến <b>IoT</b>."
        },
        {
          "label": "Stream",
          "text": "Một <b>luồng các bản ghi được lưu theo thứ tự thời gian</b>. Bản ghi mới được ghi nối vào cuối; đọc xong bản ghi <b>không bị xóa</b> mà nằm lại trong stream tới khi hết thời gian lưu, nên nhiều ứng dụng cùng đọc được và đọc lại được.",
          "children": [
            {
              "label": "Producer và consumer",
              "text": "<b>Producer</b> là bên <b>ghi</b> bản ghi vào stream (ứng dụng web, thiết bị, agent thu log). <b>Consumer</b> là bên <b>đọc</b> bản ghi từ stream để xử lý (ứng dụng trên EC2, Lambda, Flink, Firehose)."
            },
            {
              "label": "Replay",
              "text": "Việc <b>đọc lại</b> các bản ghi cũ còn trong stream, ví dụ để xử lý lại sau khi sửa lỗi hoặc để một ứng dụng mới đọc từ đầu."
            }
          ]
        },
        {
          "label": "Real-time và near real-time",
          "children": [
            {
              "label": "Real-time",
              "text": "Dữ liệu được xử lý <b>gần như ngay lập tức</b> sau khi phát sinh, độ trễ tính bằng mili giây đến dưới vài giây. Kinesis Data Streams và Managed Service for Apache Flink thuộc nhóm này."
            },
            {
              "label": "Near real-time",
              "text": "Dữ liệu được <b>gom lại thành lô nhỏ</b> (buffer) rồi mới giao, nên có độ trễ. Data Firehose thuộc nhóm này."
            }
          ]
        }
      ]
    },
    {
      "title": "Kinesis Data Streams",
      "items": [
        {
          "label": "Kinesis Data Streams (KDS)",
          "text": "Dịch vụ <b>stream dữ liệu real-time</b>: producer ghi bản ghi vào stream, stream giữ dữ liệu lại và nhiều consumer cùng đọc. Là nền tảng stream cho real-time analytics.",
          "list": [
            "Stream chia thành các <b>shard</b>; chọn capacity mode provisioned hoặc on-demand.",
            "Giữ dữ liệu từ <b>24 giờ đến 365 ngày</b>.",
            "<b>Đọc lại (replay)</b> được, <b>nhiều consumer</b> cùng đọc một stream.",
            "Giữ <b>thứ tự theo partition key</b>."
          ]
        },
        {
          "label": "Shard",
          "text": "<b>Đơn vị chứa dữ liệu và đơn vị capacity</b> của stream: mỗi stream gồm một hoặc nhiều shard, mỗi shard là một chuỗi bản ghi có thứ tự. Thêm shard là tăng capacity của stream.",
          "list": [
            "Giới hạn ghi của một shard: <b>1 MB/s</b> hoặc <b>1.000 record/s</b>.",
            "Giới hạn đọc của một shard: <b>2 MB/s</b>.",
            "Vượt mức thì lời gọi bị từ chối với lỗi <b>ProvisionedThroughputExceededException</b>."
          ],
          "children": [
            {
              "label": "Partition key",
              "text": "Giá trị producer gắn vào mỗi record, KDS dùng nó để quyết định record <b>vào shard nào</b>. Các record cùng partition key luôn vào cùng một shard, nên giữ đúng thứ tự với nhau."
            },
            {
              "label": "Hot shard",
              "text": "Shard bị <b>dồn tải</b> vì partition key phân bố lệch (quá nhiều record chung một key), trong khi các shard khác còn trống. Shard đó chạm giới hạn dù tổng capacity của stream còn dư. Cách khắc phục là đổi sang partition key phân tán đều."
            }
          ]
        },
        {
          "label": "Capacity mode",
          "text": "Cách stream được cấp capacity, tức ai quyết định số shard.",
          "children": [
            {
              "label": "Provisioned",
              "text": "Chế độ mà bạn <b>tự chọn số shard</b> và tự scale khi tải thay đổi (UpdateShardCount)."
            },
            {
              "label": "On-demand",
              "text": "Chế độ mà <b>AWS tự quản lý shard</b>. Stream tự chịu được tới khoảng <b>gấp đôi mức ghi cao nhất trong 30 ngày trước</b>, trả tiền theo GB. Hợp với traffic đột biến, khó đoán."
            },
            {
              "type": "table",
              "label": "So sánh provisioned và on-demand",
              "columns": ["Tiêu chí", "Provisioned", "On-demand"],
              "rows": [
                ["Số shard", "Tự chọn", "AWS tự quản lý"],
                ["Scale", "Tự làm (UpdateShardCount)", "Tự động, tới khoảng gấp đôi mức ghi cao nhất trong 30 ngày trước"],
                ["Trả tiền", "Theo số shard đã cấp", "Theo GB dữ liệu"],
                ["Loại tải", "Ổn định, đoán trước được", "Đột biến, khó đoán"]
              ]
            }
          ]
        },
        {
          "label": "Ghi dữ liệu vào stream",
          "text": "Producer ghi record bằng API của KDS. Gửi lẻ từng record tốn nhiều lời gọi và dễ chạm giới hạn 1.000 record/s của shard; gom nhiều record lại thì cùng số shard ghi được nhiều hơn, rẻ hơn thêm shard.",
          "children": [
            {
              "label": "PutRecords",
              "text": "API ghi <b>nhiều record trong một lời gọi</b>, tối đa <b>500 record</b> mỗi call."
            },
            {
              "label": "KPL aggregation",
              "text": "Tính năng của <b>Kinesis Producer Library</b> (KPL, thư viện phía producer): <b>gộp nhiều record nhỏ thành một record</b> trước khi gửi, nên ít chạm giới hạn số record mỗi giây."
            },
            {
              "label": "Exponential backoff",
              "text": "Cách <b>thử lại</b> lời gọi bị lỗi với thời gian chờ tăng dần sau mỗi lần. Đây chỉ là retry, <b>không làm tăng capacity</b> của stream."
            }
          ]
        },
        {
          "type": "table",
          "label": "So sánh KDS, SQS và SNS",
          "columns": ["Tiêu chí", "Kinesis Data Streams", "SQS", "SNS"],
          "rows": [
            ["Sau khi message được đọc", "Vẫn nằm trong stream tới hết thời gian lưu", "Một consumer xử lý xong rồi xóa", "Push tới subscriber rồi không lưu"],
            ["Đọc lại (replay)", "Được", "Không", "Không"],
            ["Nhiều ứng dụng cùng đọc một dữ liệu", "Được", "Không, mỗi message chỉ một consumer xử lý", "Mỗi subscriber nhận một bản sao, không đọc lại được"]
          ]
        }
      ]
    },
    {
      "title": "Đọc dữ liệu từ KDS",
      "items": [
        {
          "label": "Số consumer song song",
          "text": "Trong một ứng dụng, mỗi shard do <b>một consumer</b> đọc, nên số consumer xử lý song song bị <b>giới hạn bởi số shard</b>. Điều này khác với SQS FIFO, nơi có thể có rất nhiều message group được xử lý song song."
        },
        {
          "label": "Cách consumer nhận dữ liệu",
          "children": [
            {
              "label": "Shared throughput",
              "text": "Cách đọc <b>mặc định</b>: consumer tự polling bằng API <b>GetRecords</b>, và 2 MB/s của mỗi shard được <b>chia chung</b> cho mọi consumer. Càng nhiều consumer thì mỗi consumer càng nhận ít, dễ bị lag (chậm so với dữ liệu mới)."
            },
            {
              "label": "Enhanced Fan-Out",
              "text": "Chế độ mà <b>mỗi consumer có riêng 2 MB/s mỗi shard</b>. Dữ liệu được <b>push</b> tới consumer qua API <b>SubscribeToShard</b>, độ trễ khoảng <b>70 ms</b>."
            },
            {
              "type": "table",
              "label": "So sánh shared throughput và Enhanced Fan-Out",
              "columns": ["Tiêu chí", "Shared throughput (mặc định)", "Enhanced Fan-Out"],
              "rows": [
                ["Throughput đọc", "2 MB/s mỗi shard, chia chung cho mọi consumer", "2 MB/s mỗi shard <b>cho từng consumer</b>"],
                ["Cách nhận", "Consumer polling bằng GetRecords", "KDS push qua SubscribeToShard"],
                ["Độ trễ", "Cao hơn, tăng khi thêm consumer", "Khoảng 70 ms"]
              ]
            }
          ]
        },
        {
          "label": "Lambda đọc KDS",
          "text": "Lambda đọc stream qua <b>event source mapping</b> (cấu hình để Lambda tự polling nguồn dữ liệu rồi gọi function): record được đọc theo <b>batch</b> (lô) từ từng shard.",
          "list": [
            "Batch lỗi thì Lambda <b>retry cả batch</b> (để giữ thứ tự trong shard) tới khi thành công hoặc record hết hạn.",
            "Cấu hình được <b>bisect batch</b> (chia đôi batch lỗi để cô lập record hỏng), số lần retry tối đa và <b>on-failure destination</b> (nơi nhận thông tin về batch lỗi).",
            "Dữ liệu vẫn nằm trong stream, nên consumer lỗi không làm mất dữ liệu."
          ]
        }
      ]
    },
    {
      "title": "Firehose, Flink và các dịch vụ stream khác",
      "items": [
        {
          "label": "Amazon Data Firehose",
          "text": "Dịch vụ <b>nạp dữ liệu streaming vào nơi lưu trữ hoặc phân tích</b>, hoàn toàn managed (không phải quản lý shard hay viết consumer). Tên cũ là Kinesis Data Firehose.",
          "list": [
            "Xử lý <b>near real-time</b>: Firehose gom dữ liệu vào buffer rồi giao theo lô.",
            "Có thể <b>biến đổi dữ liệu bằng Lambda</b> trước khi giao.",
            "Đích: <b>S3, Redshift, OpenSearch, Splunk, HTTP endpoint</b>. Firehose <b>không ghi trực tiếp vào DynamoDB</b>.",
            "Mỗi Firehose stream giao tới <b>một destination</b>; không có consumer app tùy chỉnh đọc từ nó."
          ]
        },
        {
          "type": "table",
          "label": "So sánh Kinesis Data Streams và Data Firehose",
          "columns": ["Tiêu chí", "Kinesis Data Streams", "Data Firehose"],
          "rows": [
            ["Vai trò", "Lưu luồng dữ liệu cho các consumer đọc", "Nạp dữ liệu vào đích có sẵn"],
            ["Độ trễ", "Real-time", "Near real-time (có buffer)"],
            ["Consumer", "Nhiều consumer tùy chỉnh (EC2, Lambda, Flink...)", "Không có consumer tùy chỉnh; một destination mỗi stream"],
            ["Lưu và đọc lại", "Giữ 24 giờ đến 365 ngày, replay được", "Không lưu để đọc lại"],
            ["Capacity", "Shard (provisioned hoặc on-demand)", "Hoàn toàn managed"]
          ]
        },
        {
          "label": "Managed Service for Apache Flink",
          "text": "Dịch vụ chạy <b>Apache Flink</b> (framework mã nguồn mở xử lý stream) được quản lý, dùng để <b>phân tích stream real-time</b> bằng ứng dụng Flink (Java, Scala, Python, hoặc SQL qua Flink Studio). Tên cũ là <b>Kinesis Data Analytics</b>, nhiều tài liệu và câu hỏi vẫn dùng tên này. Bản cũ <b>Kinesis Data Analytics for SQL applications</b> đã ngừng hẳn từ 27/01/2026.",
          "list": [
            "Thường dùng cho streaming ETL (biến đổi dữ liệu ngay trên luồng) và tạo metric liên tục."
          ]
        },
        {
          "label": "Kinesis Video Streams",
          "text": "Dịch vụ nhận và lưu <b>stream video</b> từ thiết bị (camera...) để phát lại hoặc phân tích."
        },
        {
          "label": "Amazon MSK",
          "text": "<b>Managed Streaming for Apache Kafka</b>: Apache Kafka (nền tảng stream mã nguồn mở) được AWS quản lý. Là lựa chọn thay thế Kinesis Data Streams cho hệ thống đang dùng Kafka."
        }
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
