// DMS, MGN & Migration — AWS Database Migration Service / Application Migration Service / Application Discovery Service. Schema: xem data/README.md
SAA.add("service", {
  "id": "migration",
  "name": "DMS, MGN & Migration",
  "fullName": "AWS Database Migration Service / Application Migration Service / Application Discovery Service",
  "priority": 2,
  "summary": "Nhóm dịch vụ chuyển database (DMS) và máy chủ (MGN) từ on-premises hoặc cloud khác lên AWS với thời gian ngừng ngắn, cùng Application Discovery Service để khảo sát hệ thống trước khi chuyển. Chuyển file thì xem mục Storage Gateway, DataSync & Snow.",
  "sections": [
    {
      "title": "Tổng quan migration",
      "items": [
        {
          "label": "Migration",
          "text": "Việc <b>chuyển hệ thống đang chạy</b> (database, máy chủ, file) từ on-premises (hạ tầng tự vận hành tại trung tâm dữ liệu của mình) hoặc từ cloud khác lên AWS.",
          "children": [
            {
              "label": "Downtime",
              "text": "Khoảng thời gian <b>hệ thống ngừng phục vụ</b> trong lúc chuyển. Các công cụ migration sao chép dữ liệu liên tục trong khi nguồn vẫn chạy để rút ngắn khoảng này."
            },
            {
              "label": "Cutover",
              "text": "Thời điểm <b>chuyển hẳn ứng dụng sang hệ thống mới</b> trên AWS và ngừng dùng hệ thống cũ."
            }
          ]
        },
        {
          "type": "table",
          "label": "Dịch vụ migration theo đối tượng cần chuyển",
          "columns": ["Đối tượng cần chuyển", "Dịch vụ"],
          "rows": [
            ["Database", "DMS (khác engine thì thêm SCT hoặc DMS Schema Conversion)"],
            ["Cả máy chủ (VM, máy vật lý)", "MGN"],
            ["File, NAS", "DataSync, hoặc chuyển vật lý nếu mạng quá chậm"],
            ["Chưa biết có những máy chủ nào", "Application Discovery Service"]
          ]
        },
        {
          "label": "Chiến lược migration (7 R)",
          "text": "Bảy cách xử lý một ứng dụng khi đưa lên cloud, tên đều bắt đầu bằng chữ R. Các cách khác nhau ở mức độ thay đổi ứng dụng, từ không sửa gì đến viết lại.",
          "children": [
            {
              "label": "Rehost",
              "text": "Chuyển <b>nguyên trạng, không sửa</b> ứng dụng, còn gọi là lift-and-shift. Ví dụ: VM sang EC2 bằng MGN."
            },
            {
              "label": "Replatform",
              "text": "<b>Đổi một phần sang dịch vụ managed</b> (dịch vụ do AWS vận hành), code gần như giữ nguyên. Ví dụ: MySQL tự cài sang RDS."
            },
            {
              "label": "Refactor",
              "text": "<b>Viết lại</b> ứng dụng theo kiểu cloud-native (thiết kế để tận dụng dịch vụ cloud). Ví dụ: ứng dụng nguyên khối sang Lambda và DynamoDB."
            },
            {
              "label": "Repurchase",
              "text": "<b>Bỏ phần mềm cũ, mua SaaS</b> (phần mềm dạng dịch vụ) thay thế. Ví dụ: CRM tự cài sang Salesforce."
            },
            {
              "label": "Relocate",
              "text": "<b>Chuyển cả nền tảng ảo hóa</b>, không đổi ứng dụng. Ví dụ: cụm VMware sang môi trường VMware trên AWS."
            },
            {
              "label": "Retain",
              "text": "<b>Giữ lại, chưa chuyển</b>. Ví dụ: hệ thống còn vướng quy định."
            },
            {
              "label": "Retire",
              "text": "<b>Tắt hẳn</b> vì không còn dùng. Ví dụ: ứng dụng không ai dùng."
            }
          ]
        }
      ]
    },
    {
      "title": "DMS: chuyển database",
      "items": [
        {
          "label": "DMS (Database Migration Service)",
          "text": "Dịch vụ <b>sao chép dữ liệu từ database nguồn sang database đích</b> trong khi nguồn vẫn hoạt động bình thường.",
          "list": [
            "Nguồn và đích có thể là on-premises, EC2, RDS; đích còn có thể là S3, Redshift, DynamoDB...",
            "Không chỉ cho database: DMS nhận <b>S3 làm source</b> và ghi ra <b>Kinesis Data Streams</b> hoặc <b>Amazon MSK</b> làm target, chuyển cả dữ liệu có sẵn lẫn thay đổi mới (full load + CDC) mà không phải viết code."
          ],
          "children": [
            {
              "label": "Replication instance",
              "text": "<b>Máy chủ do DMS quản lý</b>, chạy công việc đọc dữ liệu từ nguồn và ghi sang đích. Với kiểu này bạn tự chọn kích cỡ instance và tự resize khi tải thay đổi."
            },
            {
              "label": "DMS Serverless",
              "text": "Kiểu chạy DMS <b>không cần replication instance</b>: DMS tự provision và scale capacity (tính bằng DCU, DMS Capacity Unit) theo tải replication, không phải chọn hay resize instance. Hỗ trợ full load + CDC."
            }
          ]
        },
        {
          "label": "Kiểu migration của DMS",
          "text": "Ba cách DMS chuyển dữ liệu, khác nhau ở chỗ chép dữ liệu hiện có, đồng bộ thay đổi mới, hay cả hai.",
          "children": [
            {
              "label": "Full load",
              "text": "Chép <b>toàn bộ dữ liệu hiện có</b> từ nguồn sang đích một lần."
            },
            {
              "label": "CDC (change data capture)",
              "text": "Kỹ thuật <b>bắt các thay đổi</b> (insert, update, delete) phát sinh ở database nguồn và áp dụng liên tục sang đích, giữ cho hai bên đồng bộ."
            },
            {
              "type": "table",
              "label": "So sánh ba kiểu migration",
              "columns": ["Kiểu", "Cách hoạt động", "Phù hợp với"],
              "rows": [
                ["Full load", "Chép toàn bộ dữ liệu hiện có một lần.", "Hệ thống chấp nhận ngừng trong lúc chép."],
                ["Full load + CDC", "Chép dữ liệu hiện có, rồi tiếp tục đồng bộ các thay đổi mới.", "Hệ thống cần <b>downtime tối thiểu</b>: đợi hai bên khớp nhau rồi chuyển ứng dụng sang."],
                ["CDC only", "Chỉ đồng bộ thay đổi.", "Dữ liệu ban đầu đã được chép bằng công cụ khác, hoặc cần đồng bộ liên tục."]
              ]
            }
          ]
        },
        {
          "label": "Homogeneous và heterogeneous migration",
          "text": "Hai trường hợp migration database, phân biệt theo engine (loại phần mềm database như MySQL, Oracle, PostgreSQL) của nguồn và đích.",
          "children": [
            {
              "label": "Homogeneous migration",
              "text": "Migration <b>cùng engine</b>, ví dụ MySQL sang RDS MySQL. Schema (cấu trúc bảng, index, stored procedure...) dùng lại được, nên chỉ cần DMS hoặc công cụ có sẵn của database."
            },
            {
              "label": "Heterogeneous migration",
              "text": "Migration <b>khác engine</b>, ví dụ Oracle sang Aurora PostgreSQL. Schema và stored procedure của hai engine không tương thích, nên phải chuyển đổi schema trước bằng SCT hoặc DMS Schema Conversion, sau đó DMS mới chuyển dữ liệu."
            },
            {
              "type": "table",
              "label": "So sánh homogeneous và heterogeneous migration",
              "columns": ["Kiểu", "Ví dụ", "Cần gì"],
              "rows": [
                ["Homogeneous (cùng engine)", "MySQL sang RDS MySQL", "Chỉ cần DMS hoặc công cụ có sẵn của database."],
                ["Heterogeneous (khác engine)", "Oracle sang Aurora PostgreSQL", "Chuyển đổi schema và stored procedure trước bằng <b>SCT</b> hoặc <b>DMS Schema Conversion</b>, sau đó DMS chuyển dữ liệu."]
              ]
            }
          ]
        },
        {
          "label": "Chuyển đổi schema",
          "text": "Việc <b>dịch cấu trúc database</b> (bảng, index, khóa, stored procedure) từ cú pháp của engine nguồn sang engine đích. DMS chuyển dữ liệu, còn schema do các công cụ sau xử lý.",
          "children": [
            {
              "label": "SCT (Schema Conversion Tool)",
              "text": "<b>Công cụ chuyển đổi schema</b> của AWS, cài trên máy của bạn, chuyển schema và stored procedure từ engine nguồn sang engine đích."
            },
            {
              "label": "DMS Schema Conversion",
              "text": "Tính năng <b>chuyển đổi schema nằm ngay trong DMS</b>, làm cùng việc với SCT mà không phải cài công cụ riêng."
            },
            {
              "label": "DMS Basic Schema Copy",
              "text": "Khả năng mặc định của DMS khi chuyển dữ liệu: <b>tự tạo bảng và primary key</b> ở đích, nhưng <b>không</b> chuyển secondary index, foreign key hay stored procedure. Vì vậy chỉ hợp cho test migration; production cần các object này thì dùng SCT (hoặc DMS Schema Conversion)."
            }
          ]
        }
      ]
    },
    {
      "title": "Chuyển máy chủ",
      "items": [
        {
          "label": "MGN (Application Migration Service)",
          "text": "Dịch vụ <b>chuyển nguyên máy chủ</b> (máy vật lý hoặc VM) sang EC2 theo kiểu lift-and-shift, không sửa ứng dụng.",
          "list": [
            "Cách hoạt động: cài agent lên máy nguồn, dữ liệu ổ đĩa được sao chép liên tục lên AWS, chạy thử rồi mới chuyển hẳn (cutover) trong thời gian ngắn.",
            "Hiện nay: đổi tên thành AWS Transform MGN từ 06/2026, tính năng giữ nguyên."
          ]
        },
        {
          "label": "Application Discovery Service",
          "text": "Dịch vụ <b>thu thập thông tin máy chủ on-premises</b> (cấu hình, mức sử dụng, kết nối giữa các máy) để lập kế hoạch migration.",
          "list": [
            "Có hai kiểu thu thập: <b>agentless</b> cho VMware, và <b>cài agent</b> lên từng máy để lấy chi tiết hơn.",
            "Hiện nay: không nhận khách mới từ 07/11/2025, thay bằng AWS Transform."
          ]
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
    {"q": "Chuyển hàng trăm VM lên EC2, không sửa ứng dụng", "a": "<b>MGN</b>."},
    {
      "text": "Gặp câu migration, hỏi trước: đang chuyển cái gì? Database → DMS; cả máy chủ → MGN; file, NAS → DataSync (hoặc chuyển vật lý nếu mạng quá chậm); chưa biết có những máy chủ nào → Application Discovery Service."
    }
  ],
  "compare": [
    {"name": "DataSync", "diff": "Chuyển file và object, không hiểu dữ liệu bên trong database."},
    {
      "name": "Elastic Disaster Recovery (DRS)",
      "diff": "Cũng sao chép máy chủ liên tục, nhưng để dự phòng sự cố lâu dài. MGN để chuyển một lần."
    }
  ]
});
