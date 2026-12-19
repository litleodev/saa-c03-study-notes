// VPC — Amazon Virtual Private Cloud. Schema: xem data/README.md
SAA.add("service", {
  "id": "vpc",
  "name": "VPC",
  "fullName": "Amazon Virtual Private Cloud",
  "priority": 3,
  "summary": "Mạng riêng ảo trên AWS. Phần nền tảng cho rất nhiều câu hỏi về bảo mật và kết nối.",
  "sections": [
    {
      "title": "Nền tảng: dải IP, subnet, route table",
      "items": [
        {
          "label": "Dải IP private (RFC 1918)",
          "text": "10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16. Các dải khác là IP public. <b>0.0.0.0/0</b> = mọi IPv4, <b>x.x.x.x/32</b> = đúng một IP."
        },
        {
          "label": "Subnet",
          "text": "gắn với <b>1 AZ</b>. Public subnet có route tới <b>Internet Gateway</b>; private subnet thì không."
        },
        {
          "label": "Route table",
          "text": "mỗi subnet gắn với <b>đúng 1 route table</b>; 1 route table gắn được nhiều subnet. Subnet chưa gắn rõ thì <b>tự dùng main route table</b> (implicit association) → không có subnet nào \"không có route table\"."
        },
        {
          "label": "DNS attributes của VPC",
          "text": "<b>enableDnsSupport</b> (DNS resolution, dùng Amazon-provided DNS / Route 53 Resolver) và <b>enableDnsHostnames</b> (gán DNS hostname cho instance có public IP). Muốn dùng <b>private hosted zone</b> hoặc private DNS của Interface Endpoint thì phải bật <b>cả hai</b>."
        }
      ]
    },
    {
      "title": "Đi ra internet",
      "items": [
        {
          "label": "Internet Gateway (IGW)",
          "text": "gắn vào <b>VPC</b> (mỗi VPC tối đa 1 IGW), không đặt trong subnet; tự HA và tự scale. IGW vừa là target trong route table, vừa <b>thực hiện NAT 1:1</b> giữa private IP và public IPv4/Elastic IP của instance. Vì vậy EC2 có public IP trong public subnet ra internet nhờ IGW, không cần NAT instance/gateway."
        },
        {
          "label": "4 điều kiện để instance ra internet",
          "list": [
            "IGW gắn vào VPC.",
            "Route table của subnet có 0.0.0.0/0 → IGW.",
            "Instance có public IPv4, Elastic IP hoặc IPv6.",
            "Security Group và NACL cho phép."
          ]
        },
        {
          "label": "NAT Gateway",
          "list": [
            "Cho instance trong <b>private subnet</b> đi ra internet (IPv4), không cho chiều vào.",
            "Đặt trong <b>public subnet</b>, gắn với 1 AZ, <b>bắt buộc gắn Elastic IP</b> (loại public). Route table của private subnet trỏ 0.0.0.0/0 → NAT Gateway.",
            "Chỉ ra được internet khi VPC có <b>IGW</b> và route table của public subnet chứa NAT trỏ 0.0.0.0/0 → IGW. VPC không có IGW thì NAT Gateway không ra được internet.",
            "HA: <b>mỗi AZ một NAT Gateway</b> và mỗi AZ một route table trỏ tới NAT cùng AZ.",
            "Xóa NAT Gateway thì EIP được gỡ ra nhưng vẫn còn trong account (vẫn tính phí nếu không dùng)."
          ]
        },
        {
          "label": "Egress-only Internet Gateway",
          "text": "chỉ dùng cho <b>IPv6</b>: cho đi ra internet, chặn kết nối từ ngoài vào (tương đương NAT Gateway cho IPv6). IPv4 thì dùng NAT Gateway."
        },
        {
          "type": "table",
          "label": "NAT Gateway vs NAT Instance",
          "note": "Đề hay hỏi tính năng chỉ NAT instance có: Security Group, port forwarding, bastion.",
          "columns": ["Tiêu chí", "NAT Gateway", "NAT Instance"],
          "rows": [
            ["Quản lý", "AWS quản lý", "Tự quản lý EC2 (patch, AMI)"],
            ["HA", "HA sẵn trong AZ", "Phải tự viết script failover"],
            ["Bandwidth", "Tự scale tới 100 Gbps", "Phụ thuộc instance type"],
            ["Security Group", "<b>Không</b> gắn được", "<b>Có</b>"],
            ["Kiểm soát traffic", "Chỉ NACL của subnet", "SG + NACL"],
            ["Port forwarding", "<b>Không</b>", "<b>Có</b>"],
            ["Làm bastion server", "<b>Không</b>", "<b>Có</b>"],
            ["IP public", "Bắt buộc Elastic IP", "Public IP hoặc Elastic IP"],
            ["Cấu hình riêng", "Không cần", "Phải <b>tắt Source/Destination Check</b> (chỉ NAT instance hoặc router mới cần tắt)"]
          ]
        }
      ]
    },
    {
      "title": "Bảo mật mạng: Security Group và NACL",
      "items": [
        {
          "label": "Security Group",
          "list": [
            "Ở mức <b>instance/ENI</b>, <b>stateful</b> (chiều trả về tự được phép), <b>chỉ có rule Allow</b>.",
            "Source/destination của rule chỉ có thể là: <b>CIDR IPv4/IPv6</b> (một IP = /32), <b>Security Group ID</b>, hoặc <b>prefix list</b>. Không dùng được Internet Gateway ID, NAT Gateway ID hay instance ID.",
            "Các rule <b>cộng dồn</b> (hợp lại): rule này không giới hạn rule kia. Trong template, SecurityGroupIngress = inbound, SecurityGroupEgress = outbound.",
            "SG mặc định chặn mọi inbound, cho phép mọi outbound. Có thể thu hẹp outbound (ví dụ SG web chỉ cho đi tới SG của DB trên port DB)."
          ]
        },
        {
          "label": "NACL",
          "list": [
            "Ở mức <b>subnet</b>, <b>stateless</b>: phải mở cả chiều về, tức <b>ephemeral ports 1024–65535</b>. Quên rule outbound cho dải này thì đã mở inbound ở SG lẫn NACL vẫn không kết nối được.",
            "Có cả Allow và <b>Deny</b>. Rule xét từ số nhỏ đến số lớn, <b>khớp rule đầu tiên thì dừng</b>, nên rule Deny phải có số nhỏ hơn rule Allow.",
            "NACL default cho phép tất cả; NACL tự tạo chặn tất cả cho tới khi thêm rule."
          ]
        },
        {
          "label": "Ping (ICMP)",
          "text": "ping dùng giao thức <b>ICMP</b>, không phải TCP port; SG và NACL phải cho phép ICMP thì mới ping được."
        },
        {
          "type": "table",
          "label": "Chuỗi Security Group 3 tầng",
          "note": "Rule luôn đặt ở inbound của tầng nhận, source là SG của tầng gọi tới.",
          "columns": ["SG", "Inbound", "Ghi chú"],
          "rows": [
            ["ALB", "443 từ 0.0.0.0/0", "ALB terminate HTTPS rồi chuyển xuống EC2 bằng HTTP."],
            ["EC2 (app)", "80 từ <b>SG của ALB</b>", "Không mở cho 0.0.0.0/0."],
            ["RDS", "Port DB từ <b>SG của EC2</b>", "SG stateful nên không cần mở chiều trả về."]
          ]
        },
        {
          "type": "table",
          "label": "Port hay gặp",
          "columns": ["Port", "Dịch vụ"],
          "rows": [
            ["22", "SSH"],
            ["3389", "RDP"],
            ["80 / 443", "HTTP / HTTPS"],
            ["3306", "MySQL, MariaDB, Aurora MySQL"],
            ["5432", "PostgreSQL, Aurora PostgreSQL"],
            ["1433", "SQL Server"],
            ["1521", "Oracle"],
            ["2049", "NFS (EFS)"],
            ["445", "SMB (FSx for Windows)"]
          ]
        }
      ]
    },
    {
      "title": "Gọi dịch vụ AWS không qua internet: VPC Endpoint và PrivateLink",
      "items": [
        {
          "type": "table",
          "label": "Gateway Endpoint vs Interface Endpoint",
          "note": "S3 và DynamoDB có cả hai loại; các dịch vụ khác (SQS, SNS, KMS...) chỉ có Interface Endpoint.",
          "columns": ["Tiêu chí", "Gateway Endpoint", "Interface Endpoint (PrivateLink)"],
          "rows": [
            ["Dịch vụ", "Chỉ <b>S3 và DynamoDB</b>", "Hầu hết dịch vụ, kể cả S3 và DynamoDB"],
            ["Cách hoạt động", "Là <b>target trong route table</b>", "Tạo <b>ENI có private IP</b> trong subnet, truy cập qua DNS của endpoint, không thêm route"],
            ["Phí", "<b>Miễn phí</b>", "Phí theo giờ + phí mỗi GB"],
            ["Dùng từ on-premises (DX/VPN) hoặc VPC peering", "<b>Không</b>", "<b>Có</b> (qua private VIF hoặc VPN)"]
          ]
        },
        {
          "label": "VPC endpoint policy",
          "text": "resource policy gắn trên endpoint, giới hạn bucket/action/principal được truy cập qua endpoint đó. Mặc định cho phép toàn bộ."
        },
        {
          "label": "PrivateLink (endpoint service)",
          "list": [
            "Bên cung cấp đặt service sau <b>NLB</b> và tạo <b>endpoint service</b>; bên dùng tạo <b>Interface Endpoint</b> trong VPC của mình.",
            "Chỉ mở <b>một service</b>, không nối cả mạng như peering.",
            "Chỉ hỗ trợ <b>TCP</b> (không có UDP) và đi <b>một chiều</b>: consumer gọi vào provider, provider không khởi tạo kết nối ngược lại."
          ]
        }
      ]
    },
    {
      "title": "Nối nhiều VPC và nhiều account",
      "items": [
        {
          "label": "VPC Peering",
          "text": "nối 2 VPC, <b>không bắc cầu</b> (non-transitive), CIDR không được trùng. Full-mesh peering: số kết nối tăng theo n² (n(n-1)/2), mỗi VPC tối đa 125 peering."
        },
        {
          "label": "Transit Gateway",
          "text": "hub kết nối nhiều VPC và on-premises, có bắc cầu. Một cặp VPC chỉ cần <b>một trong hai</b> (VPC Peering hoặc Transit Gateway), không cần kết hợp cả hai."
        },
        {
          "label": "Shared Services VPC",
          "text": "trong mô hình hub-and-spoke với Transit Gateway, đặt tập trung VPC endpoints, directory service... trong một VPC dùng chung thay vì tạo ở từng VPC → giảm chi phí và công quản lý."
        },
        {
          "label": "Transit VPC (cách cũ)",
          "text": "EC2 VPN appliance tự quản lý trong một VPC trung gian, tốn EC2 + license. Đã được Transit Gateway thay thế."
        },
        {
          "label": "VPC Sharing (qua RAM)",
          "list": [
            "Account sở hữu VPC chia sẻ <b>subnet</b> (không phải cả VPC) cho các account khác trong cùng AWS Organizations.",
            "Các account đó chạy EC2, RDS... ngay trong subnet được chia sẻ, nên giao tiếp nội bộ VPC mà không cần peering hay Transit Gateway.",
            "Participant tạo, sửa, xóa được tài nguyên của chính mình nhưng không xem hay sửa được tài nguyên của participant khác hoặc của owner, và không sửa được VPC, subnet, route table.",
            "<b>Không tốn phí chia sẻ</b>, chỉ dùng được trong <b>cùng Region</b>."
          ]
        },
        {
          "type": "table",
          "label": "Nối mạng riêng giữa nhiều VPC/account: so sánh chi phí",
          "columns": ["Cách", "Phí", "Đặc điểm", "Dùng khi"],
          "rows": [
            ["VPC Sharing (RAM)", "<b>Không có phí chia sẻ</b>. Traffic trong cùng AZ miễn phí", "Một VPC chung, chỉ trong cùng Region", "Nhiều account cùng Organizations, cùng Region, <b>rẻ nhất</b>"],
            ["VPC Peering", "Không có phí theo giờ, chỉ tính phí data đi qua AZ khác", "Không bắc cầu, cần n(n-1)/2 kết nối", "Ít VPC, kể cả khác Region hoặc khác Organizations"],
            ["Transit Gateway", "Phí theo giờ cho mỗi attachment + phí mỗi GB xử lý", "Hub, có bắc cầu, nối được on-premises", "Nhiều VPC, nhiều Region, hybrid, ít công quản lý"],
            ["PrivateLink", "Phí theo giờ cho mỗi endpoint + phí mỗi GB", "Chỉ mở <b>một service</b>, không nối cả mạng", "Cung cấp service cho VPC hoặc account khác"]
          ]
        }
      ]
    },
    {
      "title": "Truy cập instance, giám sát và chẩn đoán",
      "items": [
        {
          "label": "Truy cập instance private",
          "text": "<b>Bastion host</b> hoặc tốt hơn là <b>SSM Session Manager</b> (không cần mở port 22)."
        },
        {
          "label": "EC2 Instance Connect",
          "text": "SSH từ Console/CLI bằng <b>public key tạm thời</b> (đẩy vào instance lúc kết nối, hết hạn sau 60 giây) → không phải phân phối key pair dài hạn; quyền điều khiển bằng IAM, CloudTrail ghi lại. Instance có public IP → kết nối qua public IP (SG mở port 22 từ dải IP của dịch vụ). Instance private, không public IP → <b>EC2 Instance Connect Endpoint</b>."
        },
        {
          "label": "VPC Flow Logs",
          "text": "ghi log traffic IP để gửi tới CloudWatch Logs hoặc S3."
        },
        {
          "label": "Đọc triệu chứng lỗi kết nối",
          "text": "<b>connection timed out</b> = gói tin bị chặn ở tầng mạng (SG, NACL, route), ví dụ inbound rule SG của DB thiếu source là SG của app server. <b>Access denied / authentication failed</b> = đã kết nối được, lỗi nằm ở credential hoặc quyền trong DB/ứng dụng."
        }
      ]
    }
  ],
  "tips": [
    {"q": "Đáp án “subnet không gắn route table nào” hoặc “subnet gắn nhiều route table xung đột”", "a": "sai."},
    {"q": "Đề hỏi “VPC options” để private hosted zone hoạt động", "a": "bật <b>DNS hostnames</b> + <b>DNS resolution</b>."},
    {"q": "EC2 có public IPv4 trong public subnet ra internet", "a": "NAT do <b>Internet Gateway</b> làm, không qua NAT instance/gateway."},
    {"q": "Instance private cần tải bản cập nhật từ internet", "a": "<b>NAT Gateway</b>."},
    {
      "q": "Private subnet IPv4 ở nhiều AZ cần ra internet, HA",
      "a": "<b>mỗi AZ một NAT Gateway</b> trong public subnet + mỗi AZ một route table. Đáp án đặt NAT/IGW trong private subnet → sai."
    },
    {"q": "VPC không có IGW mà đáp án dùng NAT Gateway để ra internet", "a": "sai, NAT Gateway cần IGW."},
    {
      "q": "Cần Security Group, <b>port forwarding</b> hoặc <b>bastion</b> trên thiết bị NAT",
      "a": "<b>NAT instance</b>. Đáp án “NAT Gateway hỗ trợ port forwarding” → sai."
    },
    {
      "q": "Chặn một IP cụ thể, client đi thẳng vào EC2/ALB",
      "a": "<b>NACL Deny</b>. Có CloudFront đứng trước → <b>WAF IP set</b> trên CloudFront."
    },
    {
      "q": "Đã mở inbound ở SG và NACL mà vẫn không kết nối được",
      "a": "thiếu <b>NACL outbound</b> cho ephemeral ports 1024–65535."
    },
    {
      "q": "SG chặt nhất cho web + DB",
      "a": "SG web inbound 443 từ mọi nơi; SG DB inbound chỉ từ <b>SG web</b> trên port DB."
    },
    {
      "q": "Snippet SG: port 80 từ 0.0.0.0/0, port 22 từ 192.168.1.1/32",
      "a": "HTTP mở cho mọi IP, SSH chỉ một IP. Đáp án “chặn HTTP trừ 192.168.1.1” → sai."
    },
    {
      "q": "Không ping được EC2 có EIP trong public subnet",
      "a": "kiểm tra route 0.0.0.0/0 → IGW và SG/NACL cho phép <b>ICMP</b>. Loại tắt Source/Destination Check, “secondary IGW”."
    },
    {
      "q": "Private subnet truy cập S3 và/hoặc DynamoDB không qua internet, rẻ nhất",
      "a": "<b>Gateway Endpoint</b> (mỗi dịch vụ một endpoint) + route table. Loại Interface Endpoint + route table, OAI (OAI/OAC chỉ dùng cho CloudFront → S3)."
    },
    {
      "q": "EC2 private đọc/ghi S3 khối lượng lớn qua NAT, cần rẻ nhất",
      "a": "<b>Gateway Endpoint cho S3</b> + endpoint policy + route. Loại route tới IGW, Egress-only IGW, GWLB endpoint."
    },
    {"q": "Trong VPC gọi SQS, SNS, KMS... không qua internet", "a": "<b>Interface Endpoint</b> (PrivateLink). Loại NAT, IGW, VPN."},
    {"q": "On-premises qua DX/VPN cần truy cập dịch vụ AWS private", "a": "<b>Interface Endpoint</b>. Gateway Endpoint → sai."},
    {"q": "Chia sẻ một service cho VPC khác, không mở toàn bộ mạng", "a": "<b>PrivateLink</b> (NLB + Interface Endpoint)."},
    {
      "q": "Truy cập private RDS ở VPC của account đối tác, không internet/VPN/DX",
      "a": "đối tác dựng <b>NLB + endpoint service</b>, bên mình tạo <b>Interface Endpoint</b>."
    },
    {
      "q": "Truy cập <b>SaaS bên thứ ba</b> private, không cho phía SaaS khởi tạo kết nối vào",
      "a": "<b>PrivateLink</b>. Loại VPC Peering, Site-to-Site VPN, CloudFront."
    },
    {"q": "Kết nối hàng chục VPC với nhau và với on-premises", "a": "<b>Transit Gateway</b>."},
    {"q": "Đáp án dùng cả VPC Peering lẫn Transit Gateway cho cùng một cặp VPC", "a": "bẫy, chỉ cần một."},
    {
      "q": "Nhiều VPC qua Transit Gateway cần dùng chung dịch vụ, ít chi phí và công quản lý",
      "a": "<b>Shared Services VPC</b>. Loại Transit VPC, full-mesh peering, Direct Connect."
    },
    {
      "q": "Nhiều account cùng Organizations, cùng Region, EC2 giao tiếp private rẻ nhất",
      "a": "<b>VPC Sharing (RAM)</b>. Loại Transit Gateway."
    },
    {"q": "SSH vào EC2 private mà không mở port 22", "a": "<b>SSM Session Manager</b>. Bastion HA → xem mục ELB."},
    {
      "q": "SSH tạm thời, không phát key pair dài hạn, audit được, từ Console, instance có public IP",
      "a": "<b>EC2 Instance Connect</b>. Loại “bắt buộc Instance Connect Endpoint”."
    },
    {
      "q": "Lỗi <b>connection timed out</b>",
      "a": "mạng chặn: SG của DB thiếu inbound từ <b>SG của app server</b>. Lỗi <b>access denied</b> → credential/quyền DB."
    }
  ],
  "compare": [
    {"name": "Security Group vs NACL", "diff": "SG: stateful, mức instance, chỉ Allow. NACL: stateless, mức subnet, Allow + Deny."},
    {
      "name": "NAT Gateway vs NAT Instance",
      "diff": "NAT Gateway được quản lý, tự scale, HA trong AZ, không gắn SG, không port forwarding. NAT Instance tự quản lý (cách cũ), gắn được SG, port forwarding, làm bastion. Xem bảng ở trên."
    },
    {
      "name": "NAT Gateway vs Egress-only IGW",
      "diff": "NAT Gateway cho IPv4 đi ra. Egress-only IGW cho IPv6 đi ra. Cả hai đều chặn chiều vào."
    },
    {
      "name": "VPC Sharing vs Transit Gateway",
      "diff": "VPC Sharing: một VPC chung, không tốn phí, chỉ cùng Region và cùng Organizations. Transit Gateway: nối nhiều VPC riêng biệt, có bắc cầu, nối được on-premises, nhưng tính phí theo giờ và theo GB."
    },
    {
      "name": "EC2 Instance Connect vs Session Manager",
      "diff": "Instance Connect: SSH thật (port 22) bằng key tạm thời, cần public IP hoặc Instance Connect Endpoint. Session Manager: không cần port 22 hay public IP, cần SSM Agent + IAM role, log session vào S3/CloudWatch."
    }
  ]
});
