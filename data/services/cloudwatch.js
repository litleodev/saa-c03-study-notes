// CloudWatch — Amazon CloudWatch. Schema: xem data/README.md
SAA.add("service", {
  "id": "cloudwatch",
  "name": "CloudWatch",
  "fullName": "Amazon CloudWatch",
  "priority": 3,
  "summary": "Giám sát metrics, logs, alarm và dashboard.",
  "sections": [
    {
      "title": "Metrics và Alarm",
      "items": [
        {
          "label": "Metrics",
          "list": [
            "EC2 mặc định 5 phút (Detailed Monitoring: 1 phút).",
            "<b>Custom metrics</b> do ứng dụng tự đẩy lên."
          ]
        },
        {
          "label": "CloudWatch Agent",
          "text": "<b>RAM và dung lượng ổ đĩa không có sẵn</b> trong metrics EC2, cần cài <b>CloudWatch Agent</b>. Agent này (unified agent) còn gửi cả <b>log file</b> từ EC2/on-premises lên CloudWatch Logs."
        },
        {
          "label": "Alarms",
          "list": [
            "Kích hoạt SNS, Auto Scaling, hành động EC2 (stop, terminate, reboot, recover).",
            "<b>Reboot/Recover là action có sẵn của CloudWatch alarm</b>: không cần EventBridge/SNS → Lambda gọi EC2 API để reboot."
          ]
        }
      ]
    },
    {
      "title": "Logs và giám sát ứng dụng",
      "items": [
        {
          "label": "CloudWatch Logs",
          "text": "lưu log, metric filter, Logs Insights để truy vấn; export sang S3, stream qua subscription filter."
        },
        {
          "label": "Log của instance trong ASG",
          "text": "instance bị scale-in terminate thì log trên đĩa local mất theo. Dùng CloudWatch Agent đẩy log liên tục lên CloudWatch Logs."
        },
        {
          "label": "Insights và Synthetics",
          "text": "Container Insights, Lambda Insights; Synthetics canary kiểm tra endpoint."
        }
      ]
    }
  ],
  "tips": [
    {"q": "Giám sát RAM/dung lượng đĩa của EC2", "a": "<b>CloudWatch Agent</b>."},
    {"q": "Gửi email khi CPU vượt 80%", "a": "<b>CloudWatch Alarm + SNS</b>."},
    {
      "q": "EC2 lỗi phần cứng (system status check), một instance, rẻ, chấp nhận vài phút downtime",
      "a": "<b>CloudWatch alarm + Recover action</b>. Loại EventBridge “recover” (EventBridge không có target recover EC2), Trusted Advisor (chỉ khuyến nghị, không khắc phục EC2)."
    },
    {
      "q": "App/OS treo (instance status check lỗi)",
      "a": "<b>CloudWatch alarm + Reboot action</b>. Loại EventBridge/SNS → Lambda gọi API reboot."
    },
    {
      "q": "ASG scale in/out liên tục, mất log của instance đã terminate",
      "a": "<b>CloudWatch Agent đẩy log lên CloudWatch Logs</b>. Loại tắt Terminate của ASG (suspend process Terminate thì mất khả năng scale in), snapshot trước khi terminate (rườm rà)."
    }
  ],
  "compare": [
    {
      "name": "CloudTrail",
      "diff": "Ghi lại ai đã gọi API nào; CloudWatch theo dõi hiệu năng và log."
    }
  ]
});
