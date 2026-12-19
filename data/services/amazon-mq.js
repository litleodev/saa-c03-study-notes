// Amazon MQ — Amazon MQ (ActiveMQ / RabbitMQ). Schema: xem data/README.md
SAA.add("service", {
  "id": "amazon-mq",
  "name": "Amazon MQ",
  "fullName": "Amazon MQ (ActiveMQ / RabbitMQ)",
  "priority": 1,
  "summary": "Message broker ActiveMQ và RabbitMQ được quản lý. Dùng khi chuyển ứng dụng có sẵn lên AWS mà không muốn viết lại phần messaging.",
  "sections": [
    {
      "title": "Vai trò và tính năng",
      "items": [
        {
          "label": "Vai trò",
          "text": "giữ nguyên giao thức ứng dụng đang dùng (JMS, AMQP, MQTT, STOMP, OpenWire), nên thường chỉ cần đổi địa chỉ kết nối."
        },
        {
          "label": "Cả queue lẫn topic",
          "text": "một broker làm được cả hai việc, tương đương SQS và SNS."
        },
        {
          "label": "High availability",
          "text": "ActiveMQ chạy cặp active/standby ở 2 AZ; RabbitMQ chạy cluster nhiều node trên nhiều AZ. Bản single-instance không có HA."
        }
      ]
    },
    {
      "title": "Hạn chế và lựa chọn thay thế",
      "items": [
        {
          "label": "Hạn chế",
          "text": "chạy trên broker có kích thước cố định, phải chọn instance type và trả tiền theo giờ, không scale gần như vô hạn như SQS/SNS."
        },
        {
          "type": "table",
          "label": "Amazon MQ vs SQS/SNS vs tự dựng trên EC2",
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
