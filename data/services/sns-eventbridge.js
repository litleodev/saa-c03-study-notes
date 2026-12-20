// SNS & EventBridge — Amazon Simple Notification Service / Amazon EventBridge. Schema: xem data/README.md
SAA.add("service", {
  "id": "sns-eventbridge",
  "name": "SNS & EventBridge",
  "fullName": "Amazon Simple Notification Service / Amazon EventBridge",
  "priority": 3,
  "summary": "Hai dịch vụ phát một message hoặc sự kiện tới nhiều nơi nhận cùng lúc. SNS là dịch vụ pub/sub đơn giản: gửi vào một topic, mọi subscriber đều nhận được. EventBridge là event bus: nhận sự kiện từ nhiều nguồn rồi dùng rule để lọc và chuyển tới đúng nơi xử lý.",
  "sections": [
    {
      "title": "Pub/sub và các khái niệm nền",
      "items": [
        {
          "label": "Pub/sub",
          "text": "Mô hình messaging <b>publish/subscribe</b>: bên gửi phát message vào một kênh chung, mọi bên đã đăng ký kênh đó đều nhận được <b>một bản sao</b>. Bên gửi không cần biết có bao nhiêu bên nhận và đó là ai.",
          "children": [
            {
              "label": "Publisher và subscriber",
              "text": "<b>Publisher</b> là bên <b>phát</b> message. <b>Subscriber</b> là bên <b>đăng ký nhận</b> message. Một message có thể tới nhiều subscriber, khác với queue, nơi mỗi message chỉ do một consumer xử lý."
            },
            {
              "label": "Push",
              "text": "Cách giao message trong đó dịch vụ <b>chủ động đẩy</b> message tới bên nhận ngay khi có, bên nhận không phải hỏi. SNS và EventBridge đều push. Ngược lại là pull/polling (bên nhận tự hỏi để lấy về), cách <a href=\"#sqs\">SQS</a> hoạt động."
            }
          ]
        },
        {
          "label": "Event",
          "text": "Một <b>bản ghi cho biết điều gì đó vừa xảy ra</b>, ví dụ “EC2 instance đổi trạng thái” hay “có đơn hàng mới”, thường ở dạng JSON. Kiến trúc event-driven để các thành phần phản ứng với sự kiện thay vì gọi trực tiếp nhau."
        },
        {
          "label": "Mức đảm bảo khi giao",
          "text": "Cam kết của dịch vụ về việc mỗi message hoặc sự kiện được giao bao nhiêu lần.",
          "children": [
            {
              "label": "At-least-once",
              "text": "Mỗi message được giao <b>ít nhất một lần</b>: không mất, nhưng có thể trùng. EventBridge giao sự kiện theo kiểu này."
            },
            {
              "label": "Exactly-once",
              "text": "Mỗi message được xử lý <b>đúng một lần</b>, không mất và không trùng. EventBridge không có đảm bảo này; SQS FIFO thì có."
            }
          ]
        }
      ]
    },
    {
      "title": "SNS",
      "items": [
        {
          "label": "SNS",
          "text": "<b>Simple Notification Service</b>: dịch vụ pub/sub do AWS quản lý, <b>đẩy (push)</b> mỗi message tới mọi subscriber của một topic.",
          "list": [
            "SNS push ngay rồi thôi, <b>không lưu message</b> để đọc lại. Consumer cũng <b>không poll được</b> topic.",
            "SNS tự scale, không cần xin tăng limit hay provision server."
          ]
        },
        {
          "label": "Topic",
          "text": "<b>Kênh</b> mà publisher gửi message vào và subscriber đăng ký nhận. Một topic đẩy message tới nhiều subscriber.",
          "children": [
            {
              "label": "Standard topic",
              "text": "Loại topic mặc định. <b>Không đảm bảo thứ tự</b> message."
            },
            {
              "label": "FIFO topic",
              "text": "Loại topic <b>giữ thứ tự</b> message, dùng kết hợp với <b>SQS FIFO</b> làm subscriber."
            }
          ]
        },
        {
          "label": "Subscription",
          "text": "Một <b>đăng ký nhận message</b> từ topic, gồm loại nơi nhận (protocol) và địa chỉ nơi nhận (endpoint).",
          "list": [
            "Nơi nhận được hỗ trợ: <b>SQS, Lambda, HTTP(S), email, SMS, mobile push</b>.",
            "Subscriber có <b>Data Firehose</b> nhưng <b>không có Kinesis Data Streams</b>."
          ],
          "children": [
            {
              "label": "Message filtering",
              "text": "Tính năng cho mỗi subscription đặt một <b>filter policy</b> (điều kiện lọc), để subscriber chỉ nhận những message khớp điều kiện thay vì nhận tất cả message của topic."
            }
          ]
        },
        {
          "label": "Fan-out",
          "text": "Mô hình <b>một message được nhân ra cho nhiều nơi xử lý</b>: publisher gửi một lần vào SNS topic, topic đẩy bản sao tới <b>nhiều SQS queue</b>, mỗi hệ thống xử lý độc lập trên queue của mình.",
          "list": [
            "SQS đứng sau SNS đóng vai trò <b>bộ đệm</b>: message được lưu lại trong queue và consumer tự kéo về theo tốc độ riêng, điều mà SNS một mình không làm được."
          ]
        }
      ]
    },
    {
      "title": "EventBridge",
      "items": [
        {
          "label": "EventBridge",
          "text": "Dịch vụ <b>event bus</b> serverless: nhận sự kiện từ nhiều nguồn, dùng rule để lọc theo nội dung sự kiện, rồi chuyển tới các target (nơi xử lý) như Lambda, SQS, SNS, Step Functions."
        },
        {
          "label": "Event bus",
          "text": "<b>Đường ống nhận sự kiện</b>: mọi sự kiện được gửi vào một event bus, các rule gắn trên bus đó quyết định sự kiện nào đi tới đâu.",
          "list": [
            "Nguồn sự kiện gồm <b>dịch vụ AWS</b>, <b>ứng dụng tùy chỉnh</b> và <b>SaaS partner</b> (phần mềm dịch vụ của bên thứ ba đã tích hợp với EventBridge).",
            "SNS và SQS <b>không tích hợp sẵn SaaS partner</b>."
          ]
        },
        {
          "label": "Rule",
          "text": "<b>Quy tắc</b> gắn trên event bus, nói rằng sự kiện nào thì chuyển tới target nào.",
          "children": [
            {
              "label": "Event pattern",
              "text": "Điều kiện lọc của rule, so khớp với <b>nội dung sự kiện</b> (các trường trong JSON của event). Sự kiện khớp pattern thì được chuyển tới target của rule."
            },
            {
              "label": "Scheduled rule",
              "text": "Rule <b>chạy theo lịch</b> (biểu thức cron hoặc rate) thay vì chờ sự kiện, dùng để gọi target định kỳ. Cách này thay cho cron chạy trên EC2."
            }
          ]
        },
        {
          "label": "EventBridge Scheduler",
          "text": "Tính năng <b>lên lịch chuyên dụng</b> của EventBridge: gọi một target theo lịch cron, theo chu kỳ, hoặc một lần vào thời điểm định trước. Cũng thay cho cron chạy trên EC2."
        },
        {
          "label": "Archive và replay",
          "text": "<b>Archive</b> lưu lại các sự kiện đã đi qua event bus. <b>Replay</b> phát lại các sự kiện đã lưu vào bus, ví dụ để xử lý lại sau khi sửa lỗi."
        },
        {
          "label": "Schema registry",
          "text": "Nơi lưu <b>schema</b> (cấu trúc các trường) của sự kiện, để developer biết một loại sự kiện gồm những trường gì."
        },
        {
          "label": "Số lần giao và thứ tự",
          "text": "EventBridge giao sự kiện <b>at-least-once</b> (có thể trùng) và <b>không đảm bảo thứ tự</b>. SNS Standard cũng không đảm bảo thứ tự. Dịch vụ cho xử lý đúng một lần (exactly-once) là SQS FIFO."
        },
        {
          "type": "table",
          "label": "So sánh SNS và EventBridge",
          "columns": ["Tiêu chí", "SNS", "EventBridge"],
          "rows": [
            ["Mô hình", "Pub/sub đơn giản: topic và subscriber", "Event bus có rule lọc"],
            ["Nguồn sự kiện", "Publisher gửi vào topic", "Dịch vụ AWS, ứng dụng tùy chỉnh, <b>SaaS partner</b>"],
            ["Lọc", "Message filtering trên từng subscription", "Rule lọc theo nội dung của toàn bộ JSON event"],
            ["Lưu và phát lại", "Không lưu message", "Có archive và replay"],
            ["Chạy theo lịch", "Không", "Scheduled rule, EventBridge Scheduler"],
            ["Thứ tự", "Standard không đảm bảo; có FIFO topic", "Không đảm bảo"]
          ]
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
