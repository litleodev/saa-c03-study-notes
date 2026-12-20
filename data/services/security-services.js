// WAF, Shield, GuardDuty... — AWS WAF / Shield / GuardDuty / Inspector / Macie / Security Hub / Security Lake / Detective / Network Firewall / Firewall Manager. Schema: xem data/README.md
SAA.add("service", {
  "id": "security-services",
  "name": "WAF, Shield, GuardDuty...",
  "fullName": "AWS WAF / Shield / GuardDuty / Inspector / Macie / Security Hub / Security Lake / Detective / Network Firewall / Firewall Manager",
  "priority": 3,
  "summary": "Nhóm dịch vụ bảo mật của AWS, chia làm hai việc: chặn tấn công (WAF, Shield, Network Firewall, quản lý tập trung bằng Firewall Manager) và phát hiện, điều tra, tổng hợp mối đe dọa (GuardDuty, Inspector, Macie, Detective, Security Hub, Security Lake).",
  "sections": [
    {
      "title": "Khái niệm nền",
      "items": [
        {
          "label": "Các tầng mạng (Layer 3, 4, 7)",
          "text": "Cách chia việc truyền dữ liệu qua mạng thành các tầng theo mô hình OSI, mỗi tầng lo một việc. Một firewall \"ở tầng nào\" nghĩa là nó đọc và lọc được thông tin của tầng đó.",
          "children": [
            {
              "label": "Layer 3 (network)",
              "text": "Tầng lo <b>địa chỉ IP</b> và việc định tuyến gói tin từ máy nguồn tới máy đích. Giao thức: IP, ICMP. Thiết bị ở layer này chuyển nguyên cả gói tin mà không quan tâm bên trong là giao thức gì."
            },
            {
              "label": "Layer 4 (transport)",
              "text": "Tầng lo <b>kết nối giữa hai chương trình</b> qua <b>port</b>. Giao thức: TCP, UDP. Thiết bị ở layer này nhìn thấy IP và port, nhưng không hiểu nội dung bên trong kết nối."
            },
            {
              "label": "Layer 7 (application)",
              "text": "Tầng <b>nội dung của ứng dụng</b>, ví dụ một HTTP request với URL path, hostname, header, query string, cookie, body. Chỉ thiết bị ở Layer 7 mới đọc được nội dung này."
            },
            {
              "type": "table",
              "label": "So sánh Layer 3, Layer 4 và Layer 7",
              "columns": ["Tầng", "Nhìn thấy gì", "Giao thức", "Lọc được theo"],
              "rows": [
                ["Layer 3", "Địa chỉ IP nguồn và đích", "IP, ICMP", "IP, dải CIDR"],
                ["Layer 4", "Port và trạng thái kết nối", "TCP, UDP", "Port, protocol"],
                ["Layer 7", "Nội dung request của ứng dụng", "HTTP, HTTPS, DNS", "URL, header, body, tên miền"]
              ]
            }
          ]
        },
        {
          "label": "DDoS",
          "text": "<b>Distributed Denial of Service</b> là kiểu tấn công dùng <b>rất nhiều máy cùng lúc gửi traffic</b> tới một hệ thống cho tới khi nó quá tải và không phục vụ được người dùng thật. Tấn công ở Layer 3/4 làm nghẽn mạng và kết nối (ví dụ SYN flood, UDP flood); tấn công ở Layer 7 gửi dồn dập request trông như hợp lệ (ví dụ HTTP flood)."
        },
        {
          "label": "Tấn công ứng dụng web",
          "text": "Nhóm tấn công nằm trong <b>nội dung HTTP request</b> (Layer 7), lợi dụng lỗi của ứng dụng chứ không làm nghẽn mạng. Firewall chỉ xét IP và port không thấy được chúng.",
          "children": [
            {
              "label": "SQL injection",
              "text": "Kiểu tấn công <b>chèn câu lệnh SQL vào dữ liệu đầu vào</b> (ô nhập, tham số URL) để ứng dụng chạy câu lệnh đó trên database, từ đó đọc trộm, sửa hoặc xóa dữ liệu."
            },
            {
              "label": "XSS (cross-site scripting)",
              "text": "Kiểu tấn công <b>chèn mã JavaScript độc hại vào trang web</b>, để mã đó chạy trong trình duyệt của người dùng khác và lấy cắp cookie, phiên đăng nhập."
            }
          ]
        },
        {
          "label": "Finding",
          "text": "Một <b>bản ghi phát hiện</b> do dịch vụ bảo mật sinh ra, mô tả một vấn đề nó tìm thấy: vấn đề gì, ở tài nguyên nào, mức độ nghiêm trọng. GuardDuty, Inspector, Macie đều cho ra findings."
        }
      ]
    },
    {
      "title": "WAF",
      "items": [
        {
          "label": "WAF",
          "text": "<b>AWS Web Application Firewall</b> là firewall ở <b>Layer 7</b>: nó đọc nội dung từng HTTP/HTTPS request rồi cho qua hoặc chặn theo rule.",
          "list": [
            "Chặn được SQL injection, XSS, chặn theo IP, theo quốc gia, và giới hạn tần suất request (rate-based rule).",
            "Gắn vào <b>ALB, CloudFront, API Gateway, AppSync, Cognito User Pool, App Runner, Verified Access</b>.",
            "<b>Không gắn được</b> vào NLB, ASG, EC2 hay Global Accelerator; cũng <b>không gắn vào S3 bucket</b> hay bucket policy.",
            "Ứng dụng chạy thẳng trên EC2 hoặc sau NLB vẫn được WAF bảo vệ nếu có <a href=\"#cloudfront\">CloudFront</a> đứng phía trước (origin là EC2/NLB) và WAF gắn vào CloudFront."
          ]
        },
        {
          "label": "Web ACL",
          "text": "<b>Web Access Control List</b> là <b>tập hợp các rule</b> của WAF, gắn vào một tài nguyên (ALB, CloudFront...) để quyết định request nào được qua. Đây là thứ bạn thực sự tạo và gắn khi dùng WAF.",
          "children": [
            {
              "label": "Rule và action",
              "text": "Mỗi rule gồm một <b>điều kiện</b> (statement) và một <b>action</b> thực hiện khi request khớp điều kiện, ví dụ Allow (cho qua) hoặc Block (chặn)."
            },
            {
              "label": "Thứ tự xét rule",
              "text": "Rule trong web ACL được xét theo <b>priority</b>, số nhỏ xét trước; rule đầu tiên khớp mà có action Allow hoặc Block thì <b>dừng</b>, không xét rule sau. Ví dụ muốn chặn một số quốc gia nhưng vẫn cho một dải IP: trong cùng một web ACL, rule <b>IP set statement</b> (Allow) đặt priority cao hơn (xét trước) rule <b>geo match statement</b> (Block)."
            }
          ]
        },
        {
          "label": "Các loại rule của WAF",
          "children": [
            {
              "label": "IP set",
              "text": "Danh sách tối đa <b>10.000 IP/CIDR</b>, dùng trong rule (IP set statement) để chặn hoặc cho phép theo địa chỉ nguồn."
            },
            {
              "label": "Geo match",
              "text": "Điều kiện khớp theo <b>quốc gia</b> của IP nguồn (geo match statement), dùng để chặn hoặc chỉ cho phép một số quốc gia."
            },
            {
              "label": "Rate-based rule",
              "text": "Rule <b>đếm số request theo từng IP</b> trong một khoảng thời gian; IP nào vượt ngưỡng thì bị chặn."
            }
          ]
        }
      ]
    },
    {
      "title": "Shield",
      "items": [
        {
          "label": "Shield",
          "text": "Dịch vụ <b>chống DDoS</b> của AWS, có hai mức: Standard và Advanced.",
          "children": [
            {
              "label": "Shield Standard",
              "text": "Mức bảo vệ <b>miễn phí</b>, chống các kiểu DDoS phổ biến ở <b>Layer 3/4</b>."
            },
            {
              "label": "Shield Advanced",
              "text": "Mức bảo vệ DDoS nâng cao, <b>có phí</b>.",
              "list": [
                "Có đội phản ứng DDoS hỗ trợ <b>24/7</b>: <b>SRT</b> (Shield Response Team), tên cũ là <b>DRT</b> (DDoS Response Team).",
                "<b>Bảo vệ chi phí</b>: được hoàn phí phát sinh khi tài nguyên phải scale do bị tấn công.",
                "Bảo vệ trực tiếp <b>CloudFront, ALB/CLB, Route 53, Global Accelerator, Elastic IP</b> (EC2/NLB) mà không cần đổi kiến trúc.",
                "Có CloudWatch metrics và báo cáo/diagnostics cho từng sự kiện DDoS, dùng được cho audit.",
                "Dùng WAF cho tài nguyên được Shield Advanced bảo vệ thì không tốn thêm phí WAF."
              ]
            },
            {
              "type": "table",
              "label": "So sánh Shield Standard và Shield Advanced",
              "columns": ["Tiêu chí", "Shield Standard", "Shield Advanced"],
              "rows": [
                ["Phí", "Miễn phí", "Có phí"],
                ["Phạm vi", "DDoS Layer 3/4", "DDoS nâng cao trên CloudFront, ALB/CLB, Route 53, Global Accelerator, Elastic IP"],
                ["Đội hỗ trợ", "Không", "SRT (tên cũ DRT), 24/7"],
                ["Bảo vệ chi phí khi bị scale do tấn công", "Không", "Có"],
                ["Metrics và báo cáo từng sự kiện DDoS", "Không", "Có"],
                ["Phí WAF cho tài nguyên được bảo vệ", "Tính bình thường", "Không tốn thêm"]
              ]
            }
          ]
        }
      ]
    },
    {
      "title": "Firewall cho VPC và quản lý tập trung",
      "items": [
        {
          "label": "Network Firewall",
          "text": "Firewall <b>được AWS quản lý</b>, bảo vệ <b>cả VPC</b>: traffic ra vào VPC được dẫn qua nó để kiểm tra.",
          "list": [
            "Kiểm tra traffic từ <b>Layer 3 đến Layer 7</b>, với mọi giao thức chứ không riêng HTTP.",
            "Lọc được theo <b>tên miền</b>, ví dụ chỉ cho instance đi ra một số tên miền nhất định.",
            "Có chức năng phát hiện và ngăn xâm nhập (IPS)."
          ],
          "children": [
            {
              "label": "IPS",
              "text": "<b>Intrusion Prevention System</b> là hệ thống soi nội dung traffic để nhận ra dấu hiệu tấn công đã biết và <b>chặn ngay</b>. Khác với IDS (Intrusion Detection System), vốn chỉ phát hiện và cảnh báo."
            }
          ]
        },
        {
          "label": "Gateway Load Balancer (GWLB)",
          "text": "Loại load balancer dùng để <b>đưa traffic qua thiết bị firewall của bên thứ ba</b> rồi trả về đường cũ. Bản thân GWLB không lọc gì; việc lọc do thiết bị phía sau nó làm. Chi tiết ở trang <a href=\"#elb\">ELB</a>."
        },
        {
          "type": "table",
          "label": "So sánh các lớp firewall",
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
          "label": "Firewall Manager",
          "text": "Dịch vụ <b>quản lý tập trung các rule firewall trên nhiều account</b>: bạn định nghĩa policy một lần, Firewall Manager triển khai nó tới các account. Cần có AWS Organizations (dịch vụ gom nhiều account về một tổ chức).",
          "list": [
            "Quản lý được rule của <b>WAF</b>, <b>Shield Advanced</b>, <b>Security Group</b>, <b>Network Firewall</b>, <b>Route 53 Resolver DNS Firewall</b>.",
            "Tài nguyên mới tạo tự được áp policy.",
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
          "label": "GuardDuty",
          "text": "Dịch vụ <b>phát hiện mối đe dọa</b>: liên tục phân tích log của account bằng machine learning (ML) để tìm hoạt động bất thường hoặc độc hại, rồi sinh findings.",
          "list": [
            "Nguồn dữ liệu: <b>CloudTrail, VPC Flow Logs, DNS logs</b>.",
            "Ví dụ thứ nó phát hiện: instance bị dùng để đào crypto, truy cập bất thường."
          ],
          "children": [
            {
              "label": "GuardDuty S3 Protection",
              "text": "Tính năng của GuardDuty phân tích <b>CloudTrail S3 data events</b> (log các thao tác trên object) để phát hiện truy cập S3 bất thường hoặc độc hại."
            }
          ]
        },
        {
          "label": "Inspector",
          "text": "Dịch vụ <b>quét lỗ hổng phần mềm</b> cho <b>EC2, image trong ECR, Lambda</b>.",
          "children": [
            {
              "label": "CVE",
              "text": "<b>Common Vulnerabilities and Exposures</b> là danh mục công khai các lỗ hổng bảo mật đã biết của phần mềm, mỗi lỗ hổng có một mã riêng. Inspector đối chiếu phần mềm đang cài với danh mục này."
            }
          ]
        },
        {
          "label": "Macie",
          "text": "Dịch vụ <b>phát hiện và phân loại dữ liệu nhạy cảm trong S3</b>. Macie chỉ phát hiện và phân loại, không áp quyền truy cập S3.",
          "children": [
            {
              "label": "PII",
              "text": "<b>Personally Identifiable Information</b> là thông tin định danh cá nhân: họ tên, số căn cước, số thẻ tín dụng, địa chỉ... Đây là loại dữ liệu nhạy cảm chính mà Macie tìm."
            }
          ]
        },
        {
          "label": "Detective",
          "text": "Dịch vụ <b>điều tra sự cố bảo mật</b>: giúp phân tích để tìm nguyên nhân gốc của một sự cố hoặc một finding."
        },
        {
          "type": "table",
          "label": "So sánh GuardDuty, Inspector, Macie và Detective",
          "note": "Cả nhóm này, cùng với Security Hub, chỉ phát hiện, điều tra hoặc tổng hợp findings; không chặn traffic hay DDoS. Việc chặn là của WAF, Shield, Network Firewall, Security Group/NACL.",
          "columns": ["Dịch vụ", "Việc chính", "Xem xét cái gì"],
          "rows": [
            ["GuardDuty", "Phát hiện hoạt động bất thường, độc hại", "CloudTrail, VPC Flow Logs, DNS logs"],
            ["Inspector", "Quét lỗ hổng phần mềm (CVE)", "EC2, image trong ECR, Lambda"],
            ["Macie", "Phát hiện dữ liệu nhạy cảm (PII)", "Dữ liệu trong S3"],
            ["Detective", "Điều tra nguyên nhân gốc của sự cố", "Sự cố bảo mật, findings"]
          ]
        }
      ]
    },
    {
      "title": "Tổng hợp findings và log bảo mật",
      "items": [
        {
          "label": "Security Hub",
          "text": "Dịch vụ <b>tổng hợp findings</b> từ nhiều dịch vụ bảo mật (GuardDuty, Inspector, Macie...) về một nơi, và <b>kiểm tra tài nguyên theo các chuẩn bảo mật</b> (compliance)."
        },
        {
          "label": "Security Lake",
          "text": "<b>Data lake bảo mật</b> được quản lý hoàn toàn: nơi lưu tập trung log bảo mật của cả tổ chức.",
          "list": [
            "Tự thu thập log từ dịch vụ AWS (CloudTrail, VPC Flow Logs, Route 53 Resolver, Security Hub, EKS audit logs...) và từ nguồn <b>third-party</b>.",
            "Thu thập trên nhiều account (qua Organizations) và nhiều Region.",
            "Tự chuẩn hóa log sang <b>OCSF</b> và lưu dạng Parquet trong S3.",
            "Vì được quản lý hoàn toàn, ít công hơn nhiều so với tự dựng data lake bằng Lake Formation + Glue hay Lambda tự viết."
          ],
          "children": [
            {
              "label": "OCSF",
              "text": "<b>Open Cybersecurity Schema Framework</b> là một định dạng chung, mã nguồn mở cho log bảo mật. Log từ nhiều nguồn khác nhau được đưa về cùng một cấu trúc nên truy vấn chung được."
            },
            {
              "label": "Subscriber",
              "text": "Bên được cấp quyền <b>đọc dữ liệu trong Security Lake</b>. Các công cụ khác như Athena, OpenSearch, SIEM (hệ thống quản lý sự kiện bảo mật) truy cập dữ liệu qua subscriber."
            }
          ]
        },
        {
          "type": "table",
          "label": "So sánh Security Lake, Security Hub và GuardDuty",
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
    },
    {
      "q": "Đáp án dùng GuardDuty, Inspector, Macie, Detective hoặc Security Hub để <b>chặn</b> traffic hay DDoS",
      "a": "sai, các dịch vụ này chỉ phát hiện, điều tra hoặc tổng hợp findings. Muốn chặn thì dùng <b>WAF, Shield, Network Firewall, Security Group/NACL</b>."
    }
  ],
  "compare": [
    {
      "name": "IAM Access Analyzer vs Inspector",
      "diff": "Access Analyzer phân tích policy để tìm truy cập từ bên ngoài/public; Inspector quét lỗ hổng phần mềm (CVE) và network exposure."
    }
  ]
});
