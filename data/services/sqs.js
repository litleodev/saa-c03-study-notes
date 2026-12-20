// SQS — Amazon Simple Queue Service. Schema: xem data/README.md
SAA.add("service", {
  "id": "sqs",
  "name": "SQS",
  "fullName": "Amazon Simple Queue Service",
  "priority": 3,
  "summary": "Dịch vụ message queue (hàng đợi tin nhắn) do AWS quản lý hoàn toàn: thành phần gửi đặt message vào queue, thành phần nhận lấy ra xử lý sau. Nhờ vậy các thành phần của hệ thống tách rời nhau (decouple) và queue hấp thụ được tải tăng đột biến.",
  "sections": [
    {
      "title": "Message queue và các khái niệm nền",
      "items": [
        {
          "label": "Message queue",
          "text": "Một <b>hàng đợi tin nhắn</b>: nơi trung gian lưu tạm các message do một thành phần gửi vào, chờ một thành phần khác lấy ra xử lý. Bên gửi và bên nhận không cần chạy cùng lúc và không gọi trực tiếp nhau.",
          "children": [
            {
              "label": "Message",
              "text": "Một <b>gói dữ liệu</b> mô tả một việc cần làm hoặc một thông tin cần chuyển, ví dụ “xử lý đơn hàng số 123”. Message nằm trong queue cho tới khi được xử lý xong và bị xóa, hoặc hết thời gian lưu."
            },
            {
              "label": "Producer và consumer",
              "text": "<b>Producer</b> là thành phần <b>gửi</b> message vào queue (ví dụ web server nhận request). <b>Consumer</b> là thành phần <b>lấy</b> message ra và xử lý (ví dụ worker chạy trên EC2, Auto Scaling Group hoặc Lambda)."
            },
            {
              "label": "Decoupling",
              "text": "Việc <b>tách rời các thành phần</b> của hệ thống để chúng không phụ thuộc trực tiếp vào nhau. Khi có queue ở giữa, producer chỉ cần gửi message rồi làm việc khác; consumer chậm, quá tải hoặc tạm ngừng thì message vẫn nằm chờ trong queue, không bị mất. Queue cũng đóng vai trò <b>bộ đệm</b>: tải tăng đột biến thì message dồn lại trong queue và được xử lý dần."
            }
          ]
        },
        {
          "label": "Mức đảm bảo khi giao message",
          "text": "Cam kết của hệ thống messaging về việc mỗi message được giao tới consumer bao nhiêu lần.",
          "children": [
            {
              "label": "At-least-once",
              "text": "Mỗi message được giao <b>ít nhất một lần</b>: không mất message, nhưng đôi khi một message được giao hơn một lần (trùng). Ứng dụng phải chịu được việc xử lý trùng."
            },
            {
              "label": "Exactly-once",
              "text": "Mỗi message được xử lý <b>đúng một lần</b>: không mất và không trùng."
            }
          ]
        },
        {
          "label": "Polling",
          "text": "Cách consumer <b>chủ động hỏi queue</b> để lấy message về (pull), bằng API ReceiveMessage. SQS hoạt động theo kiểu này.",
          "list": [
            "SQS <b>không push</b> message tới consumer và <b>không tự gửi notification</b> khi có message mới.",
            "Cách polling chỉ ảnh hưởng tới việc nhận message, không quyết định thứ tự message."
          ],
          "children": [
            {
              "label": "Short polling",
              "text": "Kiểu polling <b>trả kết quả ngay</b>, kể cả khi queue đang rỗng. Đây là kiểu mặc định. Mỗi lần gọi đều tính tiền, nên queue ít message thì tốn tiền cho nhiều lần nhận rỗng."
            },
            {
              "label": "Long polling",
              "text": "Kiểu polling mà lời gọi <b>chờ tới khi có message</b> (hoặc hết thời gian chờ) rồi mới trả về. Bật bằng cách đặt <b>ReceiveMessageWaitTimeSeconds</b> từ 1 đến <b>20 giây</b>. Long polling giảm số lần gọi API rỗng nên giảm chi phí."
            },
            {
              "type": "table",
              "label": "So sánh short polling và long polling",
              "columns": ["Tiêu chí", "Short polling", "Long polling"],
              "rows": [
                ["Khi queue rỗng", "Trả về ngay, kết quả rỗng", "Chờ tới khi có message hoặc hết thời gian chờ"],
                ["Cấu hình", "Mặc định (thời gian chờ = 0)", "ReceiveMessageWaitTimeSeconds từ 1 đến 20 giây"],
                ["Số lần gọi API rỗng", "Nhiều", "Ít"],
                ["Chi phí", "Cao hơn", "Thấp hơn"]
              ]
            }
          ]
        }
      ]
    },
    {
      "title": "Loại queue",
      "items": [
        {
          "label": "Standard queue",
          "text": "Loại queue mặc định của SQS, ưu tiên <b>throughput</b> (lượng message xử lý được mỗi giây).",
          "list": [
            "Throughput <b>gần như không giới hạn</b>.",
            "Giao <b>at-least-once</b>: một message có thể được giao trùng.",
            "<b>Không đảm bảo thứ tự</b>: message có thể tới consumer khác với thứ tự gửi."
          ]
        },
        {
          "label": "FIFO queue",
          "text": "Loại queue <b>giữ đúng thứ tự gửi</b> (First-In-First-Out, vào trước ra trước) và xử lý mỗi message <b>exactly-once</b>, đổi lại throughput bị giới hạn.",
          "list": [
            "Tên queue <b>bắt buộc kết thúc bằng .fifo</b>; hậu tố này tính vào giới hạn 80 ký tự của tên queue.",
            "<b>Không đổi được loại queue sau khi tạo</b>: muốn chuyển Standard sang FIFO phải tạo queue FIFO mới (hoặc xóa rồi tạo lại)."
          ],
          "children": [
            {
              "label": "Throughput của FIFO",
              "text": "Giới hạn của FIFO queue là <b>300 API call/giây</b>. Mỗi call có thể gửi một <b>batch</b> (lô) tối đa <b>10 message</b>, nên throughput = 300 × batch size.",
              "list": [
                "Không batch: 300 msg/s. Batch 2 = 600, batch 4 = 1.200, batch 10 = <b>3.000 msg/s</b>.",
                "Chế độ <b>high throughput</b> cho mức cao hơn nữa."
              ]
            },
            {
              "label": "MessageGroupId",
              "text": "Thuộc tính gắn trên mỗi message của FIFO queue, cho biết message thuộc <b>message group</b> (nhóm) nào. Thứ tự chỉ được giữ <b>trong từng message group</b>.",
              "list": [
                "Các group khác nhau được nhiều consumer xử lý <b>song song</b>.",
                "Chỉ có một group thì toàn bộ message được xử lý tuần tự."
              ]
            },
            {
              "label": "Deduplication",
              "text": "Cơ chế <b>loại message trùng</b> của FIFO queue: message gửi lại với cùng deduplication ID (hoặc cùng nội dung, nếu bật content-based deduplication) trong vòng 5 phút sẽ không được đưa vào queue lần nữa."
            }
          ]
        },
        {
          "type": "table",
          "label": "So sánh Standard và FIFO",
          "columns": ["Tiêu chí", "Standard", "FIFO"],
          "rows": [
            ["Throughput", "Gần như không giới hạn", "Giới hạn hơn (300 msg/s, 3.000 msg/s khi batch; chế độ high throughput cao hơn)"],
            ["Số lần giao", "Giao <b>ít nhất một lần</b> (có thể trùng)", "Xử lý <b>đúng một lần</b>"],
            ["Thứ tự", "Không đảm bảo", "Đảm bảo thứ tự (trong từng message group)"],
            ["Tên queue", "—", "Kết thúc bằng .fifo"]
          ]
        }
      ]
    },
    {
      "title": "Vòng đời message",
      "items": [
        {
          "label": "Message retention period",
          "text": "Thời gian SQS <b>giữ một message</b> trong queue nếu chưa ai xóa nó; hết thời gian này message tự bị xóa. Đặt được từ 1 phút đến <b>14 ngày</b>, mặc định 4 ngày."
        },
        {
          "label": "Visibility timeout",
          "text": "Khoảng thời gian một message <b>bị ẩn với các consumer khác</b> sau khi một consumer đã nhận nó. SQS không tự xóa message khi giao; message chỉ tạm ẩn trong lúc đang được xử lý.",
          "list": [
            "Mặc định 30 giây, đặt được từ 0 giây đến <b>12 giờ</b>.",
            "Consumer phải gọi <b>DeleteMessage</b> sau khi xử lý xong. Nếu visibility timeout hết trước đó thì message hiện lại và consumer khác xử lý lần nữa (bị trùng).",
            "Vì vậy visibility timeout phải dài hơn thời gian xử lý; đặt bằng 0 thì gần như chắc chắn xử lý trùng.",
            "Nhờ cơ chế này, consumer chết giữa chừng (ví dụ instance bị scale-in) không làm mất việc: message nằm trong queue tới khi bị xóa, nên nó hiện lại sau visibility timeout và được consumer khác xử lý."
          ]
        },
        {
          "label": "Trì hoãn giao message",
          "text": "Hai cách làm cho message mới gửi <b>chưa hiện ra ngay</b> với consumer. Cả hai trì hoãn tối đa <b>15 phút</b>.",
          "children": [
            {
              "label": "Delay queue",
              "text": "Queue được cấu hình để trì hoãn việc giao <b>mọi message</b> gửi vào nó."
            },
            {
              "label": "Message timer",
              "text": "Thời gian trì hoãn đặt riêng cho <b>từng message</b>."
            }
          ]
        },
        {
          "label": "Dead Letter Queue (DLQ)",
          "text": "Một <b>queue riêng chứa các message xử lý thất bại nhiều lần</b>. Khi một message đã được nhận quá số lần quy định (maxReceiveCount) mà vẫn chưa bị xóa, SQS chuyển nó sang DLQ để không chặn các message khác và để kiểm tra nguyên nhân sau."
        }
      ]
    },
    {
      "title": "Consumer và thiết kế nhiều queue",
      "items": [
        {
          "label": "Scale consumer theo queue",
          "text": "Cách tăng, giảm số consumer dựa trên <b>lượng message đang chờ</b> trong queue. Vì SQS không tự gửi notification, việc scale dựa trên <b>CloudWatch metric</b> của queue.",
          "list": [
            "<b>ApproximateNumberOfMessagesVisible</b>: số message đang chờ được nhận trong queue.",
            "<b>Backlog per instance</b>: số message đang chờ chia cho số instance đang chạy; Auto Scaling Group dùng metric này để giữ lượng việc trên mỗi instance ổn định.",
            "Mỗi queue có metric riêng. Hệ thống có hai tầng xử lý với tốc độ khác nhau thì dùng <b>hai queue</b>, Auto Scaling Group của từng tầng scale theo số message trong queue của chính nó."
          ]
        },
        {
          "label": "Message priority",
          "text": "Mức ưu tiên của message, tức message quan trọng được xử lý trước. SQS <b>không có</b> tính năng này: trong một queue mọi message ngang nhau.",
          "list": [
            "Cách tạo ưu tiên là dùng <b>mỗi mức ưu tiên một queue</b> (Standard là đủ), consumer poll queue ưu tiên cao trước.",
            "FIFO chỉ giữ thứ tự, không tạo ưu tiên. Long polling và short polling chỉ ảnh hưởng cách nhận message, không quyết định thứ tự."
          ]
        },
        {
          "label": "Temporary queues",
          "text": "Các <b>hàng đợi tạm</b> dùng cho mô hình <b>request-response</b> (bên gửi gửi yêu cầu rồi chờ câu trả lời trên một queue riêng). Tạo qua <b>Temporary Queue Client</b> (thư viện Java). Nhiều virtual queue dùng chung một queue thật, nên ít gọi API và giảm chi phí."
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
