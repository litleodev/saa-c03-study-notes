// Amazon MQ — Amazon MQ (ActiveMQ / RabbitMQ). Schema: xem data/README.md
SAA.add("service", {
  "id": "amazon-mq",
  "name": "Amazon MQ",
  "fullName": "Amazon MQ (ActiveMQ / RabbitMQ)",
  "priority": 1,
  "summary": "Dịch vụ message broker được quản lý, chạy hai phần mềm mã nguồn mở ActiveMQ và RabbitMQ. Ứng dụng có sẵn đang dùng các giao thức messaging chuẩn chuyển lên AWS mà không phải viết lại phần messaging.",
  "sections": [
    {
      "title": "Message broker và giao thức",
      "items": [
        {
          "label": "Message broker",
          "text": "<b>Phần mềm trung gian nhận message từ ứng dụng gửi và chuyển tới ứng dụng nhận</b>, để hai bên không phải kết nối trực tiếp với nhau. ActiveMQ và RabbitMQ là hai message broker mã nguồn mở phổ biến trong các hệ thống on-premises.",
          "children": [
            {
              "label": "Queue",
              "text": "Kiểu giao message <b>điểm-tới-điểm</b>: mỗi message trong queue chỉ do <b>một</b> consumer nhận và xử lý. Tương đương SQS."
            },
            {
              "label": "Topic",
              "text": "Kiểu giao message <b>pub/sub</b>: mỗi message gửi vào topic được giao tới <b>mọi</b> subscriber. Tương đương SNS."
            }
          ]
        },
        {
          "label": "Giao thức messaging chuẩn",
          "text": "Các <b>giao thức và API mở</b>, không thuộc riêng nhà cung cấp nào, mà ứng dụng dùng để nói chuyện với message broker. Ứng dụng viết theo các chuẩn này chạy được với mọi broker hỗ trợ chúng.",
          "children": [
            {
              "label": "JMS",
              "text": "<b>Java Message Service</b>: API chuẩn của Java để gửi và nhận message."
            },
            {
              "label": "AMQP",
              "text": "<b>Advanced Message Queuing Protocol</b>: giao thức messaging mở, là giao thức chính của RabbitMQ."
            },
            {
              "label": "MQTT",
              "text": "Giao thức pub/sub <b>gọn nhẹ</b>, phổ biến với thiết bị IoT."
            },
            {
              "label": "STOMP",
              "text": "<b>Simple Text Oriented Messaging Protocol</b>: giao thức messaging đơn giản, dạng text."
            },
            {
              "label": "OpenWire",
              "text": "Giao thức gốc của ActiveMQ."
            }
          ]
        }
      ]
    },
    {
      "title": "Amazon MQ",
      "items": [
        {
          "label": "Amazon MQ",
          "text": "Dịch vụ chạy message broker <b>ActiveMQ</b> hoặc <b>RabbitMQ</b> do AWS quản lý: AWS lo việc cài đặt, patch và vận hành broker.",
          "list": [
            "<b>Giữ nguyên giao thức</b> ứng dụng đang dùng (JMS, AMQP, MQTT, STOMP, OpenWire), nên khi chuyển lên AWS thường chỉ cần đổi địa chỉ kết nối.",
            "Một broker làm được <b>cả queue lẫn topic</b>, tức cả hai việc tương đương SQS và SNS."
          ]
        },
        {
          "label": "High availability",
          "text": "Cách broker tiếp tục phục vụ khi một AZ gặp sự cố, tùy theo kiểu triển khai.",
          "children": [
            {
              "label": "Single-instance",
              "text": "Kiểu triển khai chỉ có <b>một broker</b>. Không có HA."
            },
            {
              "label": "Active/standby (ActiveMQ)",
              "text": "Kiểu triển khai gồm <b>một cặp broker ở 2 AZ</b>: một broker active phục vụ, một broker standby chờ sẵn để thay thế khi broker active hỏng."
            },
            {
              "label": "Cluster (RabbitMQ)",
              "text": "Kiểu triển khai gồm <b>nhiều node broker trên nhiều AZ</b> cùng hoạt động như một broker."
            }
          ]
        },
        {
          "label": "Giới hạn về scale",
          "text": "Amazon MQ chạy trên <b>broker có kích thước cố định</b>: phải chọn instance type và trả tiền theo giờ. Dịch vụ này không scale gần như vô hạn như SQS/SNS."
        }
      ]
    },
    {
      "title": "So sánh với SQS/SNS",
      "items": [
        {
          "type": "table",
          "label": "So sánh Amazon MQ, SQS/SNS và broker tự dựng trên EC2",
          "note": "<b>SQS/SNS chỉ dùng API riêng của AWS</b> (qua HTTPS), nên ứng dụng cũ dùng AMQP, MQTT, JMS, STOMP phải sửa code nếu chuyển sang SQS/SNS.",
          "columns": ["Tiêu chí", "Amazon MQ", "SQS / SNS", "RabbitMQ/ActiveMQ tự dựng trên EC2"],
          "rows": [
            ["Giao thức", "Giữ nguyên JMS, AMQP, MQTT, STOMP, OpenWire", "Chỉ API riêng của AWS (HTTPS), không hỗ trợ AMQP, MQTT, JMS, STOMP", "Giữ được giao thức"],
            ["Vận hành", "Được quản lý", "Serverless", "Phải tự vận hành (patch, HA, backup)"],
            ["Scale", "Broker kích thước cố định", "Gần như không giới hạn", "—"]
          ]
        }
      ]
    }
  ],
  "tips": [
    {
      "q": "Chuyển app đang dùng RabbitMQ, ActiveMQ hoặc JMS lên AWS, không sửa code",
      "a": "<b>Amazon MQ</b>."
    },
    {
      "q": "Phải giữ AMQP/MQTT/JMS, ít vận hành",
      "a": "<b>Amazon MQ</b>. Loại SQS, SNS, RabbitMQ tự dựng trên EC2."
    },
    {"q": "Ứng dụng mới, ít vận hành, scale lớn", "a": "<b>SQS / SNS</b>. Loại Amazon MQ."}
  ],
  "compare": [
    {
      "name": "SQS / SNS",
      "diff": "Serverless, scale gần như không giới hạn, nhưng dùng API riêng của AWS nên ứng dụng cũ phải sửa code."
    },
    {
      "name": "Amazon MSK",
      "diff": "Apache Kafka được quản lý, cho luồng dữ liệu lớn và đọc lại được. Đề nhắc Kafka thì chọn MSK."
    }
  ]
});
