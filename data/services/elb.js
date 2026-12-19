// Elastic Load Balancing — ALB / NLB / GWLB. Schema: xem data/README.md
SAA.add("service", {
  "id": "elb",
  "name": "Elastic Load Balancing",
  "fullName": "ALB / NLB / GWLB",
  "priority": 3,
  "summary": "Phân phối traffic tới nhiều target, kiểm tra health, trải trên nhiều AZ.",
  "sections": [
    {
      "title": "Chọn loại load balancer",
      "items": [
        {
          "type": "table",
          "label": "Loại load balancer",
          "note": "HTTP/HTTPS thì ALB. TCP/UDP hoặc cần IP tĩnh thì NLB. Đưa traffic qua firewall thì GWLB.",
          "columns": ["Loại", "Cách hoạt động", "Dùng khi", "Phân biệt"],
          "rows": [
            ["ALB (Layer 7)", "Hiểu HTTP/HTTPS/WebSocket. Routing theo path, host, header, query string. Target là EC2, IP, Lambda, container.", "Web, API, microservices.", "Gắn được WAF và đăng nhập qua Cognito. <b>Không có IP tĩnh</b>, chỉ có tên DNS."],
            ["NLB (Layer 4)", "Chuyển TCP/UDP/TLS, chịu hàng triệu request/giây, độ trễ rất thấp.", "Game, IoT, giao thức không phải HTTP; đối tác cần whitelist IP.", "<b>IP tĩnh mỗi AZ</b> (gắn được Elastic IP). Dùng để tạo dịch vụ PrivateLink. Không routing theo URL."],
            ["GWLB (Layer 3)", "Đưa mọi gói tin qua nhóm thiết bị bảo mật rồi trả về đường cũ, dùng giao thức GENEVE.", "Firewall, IDS/IPS của bên thứ ba.", "Không phải để chia tải cho ứng dụng."]
          ]
        },
        {
          "label": "Phạm vi và IP",
          "list": [
            "ELB là dịch vụ <b>regional</b>: phân phối qua nhiều AZ trong một region, không qua nhiều region. Đa region thì dùng Route 53 hoặc Global Accelerator.",
            "<b>ALB không gắn được Elastic IP</b>, ASG cũng không. NLB gắn được EIP nhưng là dịch vụ regional, nên nhiều region thì vẫn phải quản lý nhiều NLB."
          ]
        }
      ]
    },
    {
      "title": "Routing và target",
      "items": [
        {
          "label": "Target type",
          "list": [
            "<b>instance</b> → load balancer gửi tới <b>primary private IP</b> trên primary ENI của instance.",
            "<b>ip</b> → dùng được bất kỳ private IP nào trên bất kỳ ENI nào (kể cả IP on-premises qua DX/VPN), nên nhiều ứng dụng trên cùng một instance dùng chung được một port.",
            "Load balancer không bao giờ route tới public IP hay Elastic IP của target."
          ]
        },
        {
          "label": "Host-based routing (ALB host condition)",
          "text": "hostname không phân biệt hoa thường; <b>*</b> khớp 0 hoặc nhiều ký tự, <b>?</b> khớp đúng 1 ký tự. Rule <b>*.example.com</b> khớp test.example.com nhưng <b>không</b> khớp example.com."
        },
        {
          "label": "ALB weighted target groups",
          "text": "chia % traffic giữa 2 target group để làm blue/green hoặc canary, không phụ thuộc DNS, nhưng chỉ trong một region."
        },
        {
          "label": "Sticky sessions",
          "text": "giữ một người dùng ở cùng một target (ALB dùng cookie). Cần khi session lưu ngay trên máy chủ. Nhược điểm: tải dễ bị lệch, và target hỏng là mất session. Cách tốt hơn là lưu session ở ElastiCache hoặc DynamoDB."
        }
      ]
    },
    {
      "title": "Health check, phân tải giữa các AZ, gỡ target",
      "items": [
        {
          "label": "Health check của target group",
          "list": [
            "ELB tự gửi request tới từng target theo protocol, <b>port</b>, <b>path</b> và mã thành công đã cấu hình.",
            "ALB/NLB <b>chỉ dùng health check của chính nó</b>, không cấu hình để dùng EC2 status check được (chọn EC2 hay ELB health check là cấu hình của ASG).",
            "SG của target phải cho phép traffic từ LB, kể cả port health check; path/port sai thì target bị đánh dấu unhealthy dù app vẫn chạy."
          ]
        },
        {
          "label": "Cross-zone load balancing",
          "list": [
            "Chia đều traffic cho mọi target ở tất cả AZ, thay vì chia đều theo AZ trước. Cần khi số target giữa các AZ lệch nhau.",
            "ALB luôn bật ở mức load balancer (tắt được ở từng target group); NLB/GWLB tắt mặc định.",
            "Ví dụ tính: 2 AZ, mỗi LB node nhận 50% traffic. AZ A có 1 instance, AZ B có 4 instance. <b>Tắt</b> cross-zone: instance ở AZ A nhận 50%, mỗi instance ở AZ B nhận 12,5%. <b>Bật</b> cross-zone: mỗi instance nhận 100% / 5 = 20%."
          ]
        },
        {
          "label": "Connection draining (tên mới: deregistration delay)",
          "text": "khi gỡ một target, load balancer ngừng gửi request mới nhưng chờ request đang chạy hoàn tất (mặc định 300 giây). Request ngắn thì giảm xuống để deploy và scale in nhanh hơn."
        }
      ]
    },
    {
      "title": "HTTPS và chứng chỉ",
      "items": [
        {
          "label": "SSL/TLS termination",
          "text": "load balancer giải mã HTTPS thay cho máy chủ, dùng chứng chỉ từ ACM."
        },
        {
          "label": "TLS offload trên NLB",
          "text": "NLB có <b>TLS listener</b> (chứng chỉ ACM), giải mã TLS thay cho EC2 giống ALB và vẫn <b>giữ IP nguồn của client</b>."
        },
        {
          "label": "SNI",
          "list": [
            "Cho phép nhiều chứng chỉ trên cùng một listener, nên một ALB/NLB phục vụ được nhiều tên miền HTTPS.",
            "<b>Wildcard certificate</b> (*.example.com) chỉ phủ subdomain cấp một của <b>một</b> domain, không phủ domain khác.",
            "<b>SSL/TLS security policy</b> của listener chỉ chọn phiên bản TLS và cipher suite, không liên quan số domain."
          ]
        }
      ]
    },
    {
      "title": "Bảo mật và vị trí đặt",
      "items": [
        {
          "label": "SG của target sau load balancer",
          "text": "inbound lấy <b>SG của LB</b> làm source. Không dùng IP của ALB (thay đổi theo thời gian) hay CIDR subnet của ALB (mở luôn cho tài nguyên khác trong subnet)."
        },
        {
          "label": "Vị trí đặt",
          "text": "load balancer <b>internet-facing</b> đặt ở public subnet, target (EC2/ASG) ở private subnet nên instance không lộ ra Internet. LB <b>internal</b> chỉ có IP private, Internet không gọi vào được."
        }
      ]
    }
  ],
  "tips": [
    {"q": "Routing theo URL path (/api, /images) hoặc hostname", "a": "<b>ALB</b>."},
    {
      "q": "Cần IP tĩnh, TCP/UDP, giao thức không phải HTTP (game UDP...) hoặc hiệu năng rất cao",
      "a": "<b>NLB</b>."
    },
    {"q": "Kiểm tra toàn bộ traffic bằng firewall appliance bên thứ ba", "a": "<b>GWLB</b>."},
    {
      "q": "Cần cache response phía trước ALB",
      "a": "<b>ALB không cache response.</b> Cần cache phía trước ALB → CloudFront; cần cache ở tầng API → API Gateway caching."
    },
    {
      "q": "Đáp án “một ALB cho ASG trải trên hai Region”",
      "a": "sai. Đề đòi HA + scalability (không đòi DR đa region) → <b>ASG Multi-AZ + ALB</b>."
    },
    {
      "q": "<b>Bastion host HA</b>",
      "a": "<b>NLB public</b> (TCP 22) trỏ tới bastion trong <b>ASG</b> nhiều AZ. Loại ALB, một Elastic IP cho mọi bastion, VPC Endpoint."
    },
    {
      "q": "Workload <b>UDP</b> ở on-premises cần truy cập toàn cầu",
      "a": "<b>NLB mỗi Region với IP target group</b> trỏ về on-premises + <b>Global Accelerator</b> phía trước. Loại ALB, PrivateLink."
    },
    {
      "q": "Mọi target bị báo <b>unhealthy</b> nhưng vào bằng IP của EC2 vẫn thấy web",
      "a": "SG của EC2 chưa cho phép <b>SG của ALB</b> hoặc <b>health check path/port sai</b>. Loại gắn Elastic IP, lỗi mount EBS, “runtime không được ALB hỗ trợ”."
    },
    {
      "q": "Các AZ có số instance khác nhau nên tải bị lệch",
      "a": "bật <b>cross-zone load balancing</b>."
    },
    {
      "q": "Request đang xử lý bị ngắt khi ASG scale in",
      "a": "<b>deregistration delay</b> (connection draining)."
    },
    {
      "q": "Nhiều domain khác nhau dùng HTTPS trên <b>cùng một ALB</b>",
      "a": "nhiều certificate trên listener (<b>SNI</b>). Loại wildcard certificate, SSL Security Policy, HTTP→HTTPS redirect."
    },
    {
      "q": "EC2 chỉ nhận traffic từ ALB",
      "a": "inbound SG của EC2 lấy <b>SG của ALB</b> làm source. Loại IP của ALB, “SG của ASG”, CIDR subnet của ALB."
    },
    {
      "q": "Web public cần offload TLS, bảo mật nhất",
      "a": "<b>load balancer ở public subnet</b>, <b>ASG/EC2 ở private subnet</b>."
    }
  ],
  "compare": [
    {
      "name": "Global Accelerator",
      "diff": "Cung cấp IP anycast toàn cầu, đặt phía trước ALB/NLB ở nhiều region."
    }
  ]
});
