// DMS, MGN & Migration — AWS Database Migration Service / Application Migration Service / Application Discovery Service. Schema: xem data/README.md
SAA.add("service", {
  "id": "migration",
  "name": "DMS, MGN & Migration",
  "fullName": "AWS Database Migration Service / Application Migration Service / Application Discovery Service",
  "priority": 2,
  "summary": "Chuyển database và máy chủ từ on-premises hoặc cloud khác lên AWS với thời gian ngừng ngắn. Chuyển file thì xem mục Storage Gateway, DataSync & Snow.",
  "sections": [
    {
      "title": "Tổng quan: chọn công cụ và chiến lược",
      "items": [
        {
          "type": "table",
          "label": "Chọn công cụ",
          "note": "Hỏi trước: đang chuyển cái gì?",
          "columns": ["Cần chuyển", "Dùng"],
          "rows": [
            ["Database", "DMS (khác engine thì thêm SCT hoặc DMS Schema Conversion)"],
            ["Cả máy chủ (VM, máy vật lý)", "MGN"],
            ["File, NAS", "DataSync, hoặc chuyển vật lý nếu mạng quá chậm"],
            ["Chưa biết có những máy chủ nào", "Application Discovery Service"]
          ]
        },
        {
          "type": "table",
          "label": "Chiến lược migration (7 R)",
          "columns": ["Chiến lược", "Nghĩa là", "Ví dụ"],
          "rows": [
            ["Rehost", "Chuyển nguyên trạng, không sửa.", "VM sang EC2 bằng MGN."],
            ["Replatform", "Đổi một phần sang dịch vụ managed, code gần như giữ nguyên.", "MySQL tự cài sang RDS."],
            ["Refactor", "Viết lại theo kiểu cloud-native.", "Ứng dụng nguyên khối sang Lambda và DynamoDB."],
            ["Repurchase", "Bỏ phần mềm cũ, mua SaaS.", "CRM tự cài sang Salesforce."],
            ["Relocate", "Chuyển cả nền tảng ảo hóa, không đổi ứng dụng.", "Cụm VMware sang môi trường VMware trên AWS."],
            ["Retain", "Giữ lại, chưa chuyển.", "Hệ thống còn vướng quy định."],
            ["Retire", "Tắt hẳn vì không còn dùng.", "Ứng dụng không ai dùng."]
          ]
        }
      ]
    },
    {
      "title": "DMS: chuyển database",
      "items": [
        {
          "label": "DMS",
          "list": [
            "Sao chép dữ liệu từ database nguồn sang đích trong khi <b>nguồn vẫn hoạt động</b>.",
            "Nguồn và đích có thể là on-premises, EC2, RDS; đích còn có thể là S3, Redshift, DynamoDB...",
            "Không chỉ cho database: nhận <b>S3 làm source</b> và ghi ra <b>Kinesis Data Streams</b> hoặc <b>Amazon MSK</b> làm target, chuyển cả dữ liệu có sẵn lẫn thay đổi mới (full load + CDC), không phải viết code."
          ]
        },
        {
          "type": "table",
          "label": "Kiểu migration của DMS",
          "columns": ["Kiểu", "Cách hoạt động", "Dùng khi"],
          "rows": [
            ["Full load", "Chép toàn bộ dữ liệu hiện có một lần.", "Chấp nhận ngừng hệ thống trong lúc chép."],
            ["Full load + CDC", "Chép dữ liệu hiện có, rồi tiếp tục đồng bộ các thay đổi mới (CDC: change data capture).", "Cần <b>downtime tối thiểu</b>: đợi hai bên khớp nhau rồi chuyển ứng dụng sang."],
            ["CDC only", "Chỉ đồng bộ thay đổi.", "Đã chép dữ liệu ban đầu bằng công cụ khác, hoặc cần đồng bộ liên tục."]
          ]
        },
        {
          "label": "DMS Serverless",
          "text": "tự provision và scale capacity (DCU) theo tải replication, không phải chọn/resize replication instance; hỗ trợ full load + CDC."
        },
        {
          "type": "table",
          "label": "Cùng hay khác engine",
          "columns": ["Kiểu", "Ví dụ", "Cần gì"],
          "rows": [
            ["Homogeneous (cùng engine)", "MySQL sang RDS MySQL", "Chỉ cần DMS hoặc công cụ có sẵn của database."],
            ["Heterogeneous (khác engine)", "Oracle sang Aurora PostgreSQL", "Chuyển đổi schema và stored procedure trước bằng <b>SCT</b> hoặc <b>DMS Schema Conversion</b>, sau đó DMS chuyển dữ liệu."]
          ]
        },
        {
          "label": "DMS Basic Schema Copy",
          "text": "tự tạo bảng + primary key ở đích, <b>KHÔNG</b> chuyển secondary index, foreign key hay stored procedure; chỉ hợp cho test migration. Production cần các object này → dùng SCT (hoặc DMS Schema Conversion)."
        }
      ]
    },
    {
      "title": "Chuyển máy chủ",
      "items": [
        {
          "label": "MGN (Application Migration Service)",
          "text": "chuyển nguyên máy chủ sang EC2 (lift-and-shift). Cài agent lên máy nguồn, dữ liệu ổ đĩa được sao chép liên tục, chạy thử rồi mới chuyển hẳn (cutover) trong thời gian ngắn. Hiện nay: đổi tên thành AWS Transform MGN từ 06/2026, tính năng giữ nguyên."
        },
        {
          "label": "Application Discovery Service",
          "text": "thu thập thông tin máy chủ on-premises (cấu hình, mức sử dụng, kết nối giữa các máy) để lập kế hoạch. Có kiểu agentless cho VMware và kiểu cài agent để lấy chi tiết hơn. Hiện nay: không nhận khách mới từ 07/11/2025, thay bằng AWS Transform."
        }
      ]
    }
  ],
  "tips": [
    {"q": "Chuyển database lên AWS, downtime tối thiểu", "a": "<b>DMS full load + CDC</b>."},
    {
      "q": "Đồng bộ liên tục (CDC) từ database on-premises sang AWS",
      "a": "<b>DMS CDC</b>. Loại Glue (ETL kiểu batch, không đồng bộ thay đổi liên tục từ database), Lambda (database như Oracle không trigger được Lambda khi dữ liệu thay đổi)."
    },
    {
      "q": "Stream dữ liệu có sẵn và thay đổi mới từ S3 sang Kinesis Data Streams, không code",
      "a": "<b>DMS</b> (S3 source → KDS target). Loại S3 event → Lambda (phải tự viết code), S3 → SNS → KDS (SNS không có KDS làm subscriber)."
    },
    {
      "q": "Full load + CDC, lượng dữ liệu dao động, compute tự scale",
      "a": "<b>DMS Serverless</b>. Loại DMS trên EC2 + Auto Scaling, Glue, Lambda."
    },
    {
      "q": "Oracle sang Aurora PostgreSQL (khác engine)",
      "a": "<b>SCT (hoặc DMS Schema Conversion) + DMS</b>."
    },
    {
      "q": "Phải giữ secondary index, foreign key, stored procedure khi đổi engine",
      "a": "<b>SCT + DMS</b>. Loại Basic Schema Copy, Glue, Snowball."
    },
    {"q": "Chuyển hàng trăm VM lên EC2, không sửa ứng dụng", "a": "<b>MGN</b>."}
  ],
  "compare": [
    {"name": "DataSync", "diff": "Chuyển file và object, không hiểu dữ liệu bên trong database."},
    {
      "name": "Elastic Disaster Recovery (DRS)",
      "diff": "Cũng sao chép máy chủ liên tục, nhưng để dự phòng sự cố lâu dài. MGN để chuyển một lần."
    }
  ]
});
