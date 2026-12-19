// Disaster Recovery — Chiến lược DR: RPO & RTO. Schema: xem data/README.md
SAA.add("service", {
  "id": "dr",
  "name": "Disaster Recovery",
  "fullName": "Chiến lược DR: RPO & RTO",
  "priority": 3,
  "summary": "Bốn chiến lược DR, đánh đổi giữa chi phí và thời gian khôi phục.",
  "sections": [
    {
      "title": "RPO, RTO và 4 chiến lược DR",
      "items": [
        {
          "label": "RPO và RTO",
          "list": [
            "<b>RPO</b> (Recovery Point Objective): lượng dữ liệu tối đa chấp nhận mất (tính theo thời gian).",
            "<b>RTO</b> (Recovery Time Objective): thời gian tối đa chấp nhận hệ thống ngừng."
          ]
        },
        {
          "type": "table",
          "label": "4 chiến lược DR",
          "columns": ["Chiến lược", "Cách hoạt động", "RPO/RTO"],
          "rows": [
            ["Backup & Restore", "Rẻ nhất.", "Tính bằng giờ."],
            ["Pilot Light", "Phần lõi (database) luôn chạy và đồng bộ, phần còn lại khởi động khi có sự cố.", "Cỡ hàng chục phút."],
            ["Warm Standby", "Bản thu nhỏ của toàn hệ thống luôn chạy, scale lên khi có sự cố.", "RTO cỡ phút."],
            ["Multi-Site Active-Active", "Chạy đầy đủ ở nhiều region; đắt nhất.", "Gần bằng 0."]
          ]
        },
        {
          "label": "Hạ tầng chạy sẵn vs dựng khi có sự cố",
          "text": "dựng hạ tầng bằng CloudFormation lúc có sự cố phải chờ provision nên RTO dài. Cần downtime thấp nhất thì hạ tầng (ALB + ASG) phải chạy sẵn."
        }
      ]
    },
    {
      "title": "Công cụ DR",
      "items": [
        {
          "label": "Công cụ",
          "list": [
            "AWS Backup (backup tập trung, copy sang region/account khác).",
            "AWS Elastic Disaster Recovery.",
            "Aurora Global Database, DynamoDB Global Tables, S3 CRR.",
            "Route 53 failover."
          ]
        },
        {
          "label": "AWS Backup Vault Lock",
          "text": "khóa backup vault kiểu WORM, chống xóa hoặc rút ngắn thời gian giữ recovery point. Chỉ áp dụng cho recovery point nằm trong vault của AWS Backup (do AWS Backup tạo hoặc copy vào); không bảo vệ snapshot tạo bằng script hay Data Lifecycle Manager."
        }
      ]
    }
  ],
  "tips": [
    {"q": "Chi phí thấp nhất, chấp nhận vài giờ", "a": "<b>Backup & Restore</b>."},
    {"q": "Database luôn đồng bộ, phần còn lại chỉ bật khi có sự cố", "a": "<b>Pilot Light</b>."},
    {"q": "RTO vài phút, có hệ thống chạy sẵn ở mức nhỏ", "a": "<b>Warm Standby</b>."},
    {"q": "RTO/RPO gần như bằng 0", "a": "<b>Multi-Site Active-Active</b>."},
    {
      "q": "Từ khóa “scaled-down version of a fully functional environment, always running”",
      "a": "<b>Warm Standby</b>; “minimal version / core elements” → <b>Pilot Light</b>; “active-active” → <b>Multi-Site</b>."
    },
    {
      "q": "Đề hỏi LEAST downtime",
      "a": "hạ tầng <b>chạy sẵn</b> (ALB + ASG). Loại dựng hạ tầng bằng CloudFormation khi có sự cố."
    },
    {"q": "Quản lý backup tập trung cho nhiều dịch vụ và account", "a": "<b>AWS Backup</b>."},
    {
      "q": "DR từ on-premises sang AWS",
      "a": "<b>Route 53 failover</b> (primary on-premises, secondary ALB trên AWS) + <b>Storage Gateway Volume Stored</b>."
    }
  ],
  "compare": []
});
