// WAF, Shield, GuardDuty... — AWS WAF / Shield / GuardDuty / Inspector / Macie / Security Hub / Security Lake / Detective / Network Firewall / Firewall Manager. Schema: xem data/README.md
SAA.add("service", {
  "id": "security-services",
  "name": "WAF, Shield, GuardDuty...",
  "fullName": "AWS WAF / Shield / GuardDuty / Inspector / Macie / Security Hub / Security Lake / Detective / Network Firewall / Firewall Manager",
  "priority": 3,
  "summary": "Nhóm dịch vụ bảo vệ và phát hiện mối đe dọa. Đề hay hỏi \"dùng dịch vụ nào\" nên cần nhớ rõ chức năng của từng cái.",
  "sections": [
    {
      "title": "WAF: firewall tầng 7",
      "items": [
        {
          "label": "WAF",
          "list": [
            "Firewall tầng 7, chặn SQL injection, XSS, rate-based rule, chặn IP/quốc gia.",
            "Gắn vào ALB, CloudFront, API Gateway, AppSync, Cognito User Pool, App Runner, Verified Access.",
            "<b>Không gắn được</b> vào NLB, ASG, EC2 hay Global Accelerator; cũng <b>không gắn vào S3 bucket</b> hay bucket policy."
          ]
        },
        {
          "label": "WAF IP set",
          "text": "danh sách tối đa 10.000 IP/CIDR dùng trong rule để chặn hoặc cho phép."
        },
        {
          "label": "Rate-based rule",
          "text": "<b>Rate-based rule</b> là rule của WAF: đếm request theo IP trong một khoảng thời gian, vượt ngưỡng thì chặn."
        },
        {
          "label": "Thứ tự rule trong WAF web ACL",
          "text": "rule được xét theo <b>priority</b> (số nhỏ xét trước); rule đầu tiên khớp có action Allow hoặc Block thì dừng. Ví dụ chặn một số quốc gia nhưng vẫn cho một dải IP: rule <b>IP set statement</b> (Allow) đặt priority cao hơn rule <b>geo match statement</b> (Block), trong cùng một web ACL."
        },
        {
          "label": "Cần WAF mà app không có ALB/CloudFront",
          "text": "app chạy thẳng trên EC2 hoặc sau NLB thì đặt <b>CloudFront</b> phía trước (origin là EC2/NLB) rồi gắn WAF vào CloudFront, hoặc đổi NLB sang ALB."
        }
      ]
    },
    {
      "title": "Shield: chống DDoS",
      "items": [
        {
          "label": "Shield Standard",
          "text": "miễn phí, chống DDoS tầng 3/4."
        },
        {
          "label": "Shield Advanced",
          "list": [
            "<b>Shield Advanced:</b> có phí, có đội phản ứng DDoS hỗ trợ <b>24/7</b> (SRT, tên cũ là <b>DRT</b> – DDoS Response Team), bảo vệ chi phí khi bị scale do tấn công.",
            "Bảo vệ trực tiếp <b>CloudFront, ALB/CLB, Route 53, Global Accelerator, Elastic IP</b> (EC2/NLB) mà không cần đổi kiến trúc.",
            "Có CloudWatch metrics và báo cáo/diagnostics từng sự kiện DDoS (phục vụ audit); dùng WAF cho resource được Shield Advanced bảo vệ không tốn thêm phí WAF."
          ]
        }
      ]
    },
    {
      "title": "Firewall cho VPC và quản lý tập trung",
      "items": [
        {
          "type": "table",
          "label": "Chọn lớp firewall",
          "columns": ["Lớp", "Bảo vệ ở đâu", "Làm được gì"],
          "rows": [
            ["Security Group", "Instance/ENI", "Chỉ cho phép theo IP, port, hoặc Security Group khác. Stateful."],
            ["NACL", "Subnet", "Cho phép hoặc chặn theo IP, port. Stateless."],
            ["WAF", "ALB, CloudFront, API Gateway...", "Lọc nội dung <b>HTTP</b>: SQL injection, XSS."],
            ["Network Firewall", "Cả VPC", "Lọc mọi giao thức, theo tên miền, có IPS."],
            ["GWLB", "Đường đi của traffic", "Đưa traffic qua firewall của <b>bên thứ ba</b>."]
          ]
        },
        {
          "label": "Network Firewall",
          "text": "firewall được quản lý, bảo vệ <b>cả VPC</b>. Kiểm tra traffic ra vào từ tầng 3 đến tầng 7, lọc theo tên miền, có chức năng phát hiện và ngăn xâm nhập (IPS)."
        },
        {
          "label": "Firewall Manager",
          "list": [
            "Quản lý tập trung (cần AWS Organizations) rule <b>WAF</b>, <b>Shield Advanced</b>, <b>Security Group</b>, <b>Network Firewall</b>, <b>Route 53 Resolver DNS Firewall</b> trên nhiều account; tài nguyên mới tự được áp policy.",
            "Không cấu hình GuardDuty, Inspector hay route table.",
            "Tự Firewall Manager không chặn traffic: việc chặn do các rule (WAF, Security Group...) mà nó triển khai."
          ]
        }
      ]
    },
    {
      "title": "Phát hiện và điều tra mối đe dọa",
      "items": [
        {
          "label": "Dịch vụ phát hiện không tự chặn",
          "text": "GuardDuty, Inspector, Macie, Detective, Security Hub chỉ phát hiện, điều tra hoặc tổng hợp findings; không chặn traffic hay DDoS. Muốn chặn thì dùng WAF, Shield, Network Firewall, Security Group/NACL."
        },
        {
          "label": "GuardDuty",
          "list": [
            "Phát hiện mối đe dọa bằng ML từ CloudTrail, VPC Flow Logs, DNS logs (ví dụ đào crypto, truy cập bất thường).",
            "<b>GuardDuty S3 Protection</b>: phân tích CloudTrail S3 data events để phát hiện truy cập S3 bất thường hoặc độc hại."
          ]
        },
        {"label": "Inspector", "text": "quét lỗ hổng (CVE) cho EC2, image trong ECR, Lambda."},
        {
          "label": "Macie",
          "text": "phát hiện dữ liệu nhạy cảm (PII) trong S3. <b>Macie</b> chỉ phát hiện và phân loại dữ liệu nhạy cảm, không áp quyền truy cập S3."
        },
        {"label": "Detective", "text": "điều tra, phân tích nguyên nhân gốc của sự cố bảo mật."}
      ]
    },
    {
      "title": "Tổng hợp findings và log bảo mật",
      "items": [
        {
          "label": "Security Hub",
          "text": "tổng hợp findings từ nhiều dịch vụ bảo mật, kiểm tra theo chuẩn."
        },
        {
          "label": "Security Lake",
          "list": [
            "Data lake bảo mật được quản lý hoàn toàn. Tự thu thập log từ dịch vụ AWS (CloudTrail, VPC Flow Logs, Route 53 Resolver, Security Hub, EKS audit logs...) và từ nguồn <b>third-party</b>, trên nhiều account (qua Organizations) và nhiều Region.",
            "Tự chuẩn hóa sang <b>OCSF</b>, lưu dạng Parquet trong S3. Công cụ khác (Athena, OpenSearch, SIEM) truy cập dữ liệu qua <b>subscriber</b>.",
            "Ít công hơn nhiều so với tự dựng data lake bằng Lake Formation + Glue hay Lambda tự viết."
          ]
        },
        {
          "type": "table",
          "label": "Phân biệt Security Lake, Security Hub, GuardDuty",
          "columns": ["Dịch vụ", "Vai trò", "Dữ liệu"],
          "rows": [
            ["Security Lake", "<b>Lưu trữ tập trung</b> log bảo mật", "Raw log từ AWS + third-party, chuẩn OCSF, lưu dài hạn trong S3"],
            ["Security Hub", "<b>Tổng hợp findings</b>, kiểm tra compliance", "Findings từ GuardDuty, Inspector, Macie..."],
            ["GuardDuty", "<b>Phát hiện</b> mối đe dọa", "Phân tích CloudTrail, VPC Flow Logs, DNS logs để sinh findings"]
          ]
        }
      ]
    }
  ],
  "tips": [
    {
      "q": "Chặn SQL injection, XSS cho CloudFront/ALB/API Gateway",
      "a": "<b>WAF</b> web ACL. Loại Firewall Manager, Security Hub, Route 53."
    },
    {"q": "Chặn một IP tấn công, app đi qua CloudFront hoặc ALB", "a": "<b>WAF IP set rule</b>."},
    {
      "q": "Chặn IP gửi quá N request/giây vào ALB",
      "a": "<b>WAF rate-based rule</b>. Loại Shield Advanced, NACL, sticky sessions."
    },
    {"text": "NACL gắn vào subnet (không gắn vào ALB), chỉ chặn IP/CIDR cố định, không đếm request. Sticky sessions chỉ giữ user ở cùng một target, không chặn gì."},
    {
      "q": "Chặn/cho phép theo quốc gia, app sau ALB (không có CloudFront)",
      "a": "<b>WAF geo match rule</b> gắn vào ALB. Loại Security Group, NACL."
    },
    {"text": "Security Group, NACL và bản thân ALB không lọc được theo quốc gia."},
    {
      "q": "Chặn một số quốc gia nhưng vẫn cho một dải IP",
      "a": "cùng một web ACL: <b>IP set (Allow, priority cao hơn) + geo match (Block)</b>."
    },
    {
      "q": "Cần WAF cho app đang dùng NLB",
      "a": "<b>đổi sang ALB</b> hoặc <b>đặt CloudFront phía trước</b>."
    },
    {
      "q": "App chạy thẳng trên EC2 (chưa có ALB) cần WAF",
      "a": "<b>CloudFront trỏ tới EC2 + WAF trên CloudFront</b>. Loại “WAF gắn thẳng EC2”, “WAF chỉ gắn được ALB/API Gateway”."
    },
    {"text": "Security Group và NACL <b>không gắn được vào CloudFront</b>."},
    {"q": "Bảo vệ DDoS nâng cao, hỗ trợ 24/7", "a": "<b>Shield Advanced</b>."},
    {
      "q": "DDoS trên ALB, cần log/báo cáo để audit, ít đổi kiến trúc",
      "a": "<b>Shield Advanced</b> + SRT/DRT. Loại GuardDuty, Inspector, thêm CloudFront + WAF."
    },
    {"text": "Thêm CloudFront + WAF trước ALB là thay đổi kiến trúc, còn Shield Advanced bảo vệ thẳng ALB."},
    {
      "q": "Chỉ cho instance trong VPC ra một số tên miền nhất định",
      "a": "<b>Network Firewall</b>."
    },
    {
      "q": "Áp rule WAF thống nhất cho mọi account trong Organization",
      "a": "<b>Firewall Manager</b>."
    },
    {
      "q": "Firewall Manager quản lý được gì",
      "a": "<b>WAF, Shield Advanced, Security Group</b> (+ Network Firewall, DNS Firewall). Loại GuardDuty, Inspector, Route Table."
    },
    {"q": "Phát hiện hoạt động bất thường trong account", "a": "<b>GuardDuty</b>."},
    {"q": "Quét lỗ hổng phần mềm trên EC2", "a": "<b>Inspector</b>."},
    {"q": "Tìm thẻ tín dụng hoặc PII trong S3", "a": "<b>Macie</b>."},
    {
      "q": "S3 cần phát hiện cả dữ liệu nhạy cảm lẫn hoạt động độc hại",
      "a": "<b>Macie + GuardDuty</b>. Đáp án đảo vai trò hai dịch vụ → sai."
    },
    {
      "q": "Tập trung log bảo mật từ nhiều account + nguồn third-party, chuẩn hóa, ít công nhất",
      "a": "<b>Security Lake</b>. Loại Lake Formation + Glue, Lambda tự viết."
    }
  ],
  "compare": [
    {
      "name": "IAM Access Analyzer vs Inspector",
      "diff": "Access Analyzer phân tích policy để tìm truy cập từ bên ngoài/public; Inspector quét lỗ hổng phần mềm (CVE) và network exposure."
    }
  ]
});
