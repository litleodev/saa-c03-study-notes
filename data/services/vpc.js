// VPC — Amazon Virtual Private Cloud. Schema: xem data/README.md
SAA.add("service", {
  "id": "vpc",
  "name": "VPC",
  "fullName": "Amazon Virtual Private Cloud",
  "priority": 3,
  "summary": "Mạng riêng ảo của bạn trong một Region: tự chọn dải IP, chia thành subnet theo AZ, rồi tự quyết định gói tin được đi đường nào và ai được vào, ra. Mọi tài nguyên có IP (EC2, RDS, Lambda trong VPC, ALB...) đều nằm trong một VPC.",
  "sections": [
    {
      "title": "VPC, CIDR và subnet",
      "items": [
        {
          "label": "VPC",
          "text": "Một <b>mạng ảo riêng</b> của bạn trên AWS, tách biệt về logic với mạng của các khách hàng khác. VPC thuộc <b>1 Region</b>, trải qua mọi AZ của Region đó, và có một dải IP do bạn chọn.",
          "children": [
            {
              "label": "Default VPC",
              "text": "VPC có sẵn trong mỗi Region để chạy thử ngay: dải 172.31.0.0/16, mỗi AZ một public subnet, đã gắn Internet Gateway."
            },
            {
              "label": "DNS attributes",
              "text": "Hai thuộc tính của VPC: <b>enableDnsSupport</b> (DNS resolution, dùng Amazon-provided DNS / Route 53 Resolver) và <b>enableDnsHostnames</b> (gán DNS hostname cho instance có public IP). Muốn dùng <b>private hosted zone</b> hoặc private DNS của Interface Endpoint thì phải bật <b>cả hai</b>."
            }
          ]
        },
        {
          "label": "CIDR",
          "text": "Cách viết một <b>dải địa chỉ IP</b>, dạng <b>địa chỉ/số bit cố định</b>.",
          "list": [
            "<b>10.0.0.0/16</b>: 16 bit đầu (10.0) cố định, phần còn lại thay đổi được, tức từ 10.0.0.0 đến 10.0.255.255.",
            "Số IP trong dải = 2<sup>(32 − số sau dấu /)</sup>: <b>/16 = 65.536 IP</b>, /20 = 4.096, <b>/24 = 256</b>, /28 = 16. Số sau dấu / càng lớn thì dải càng nhỏ.",
            "<b>0.0.0.0/0</b> = mọi địa chỉ IPv4; <b>x.x.x.x/32</b> = đúng một IP.",
            "CIDR của VPC và của subnet nằm trong khoảng <b>/16 (lớn nhất) đến /28 (nhỏ nhất)</b>. CIDR chính của VPC không sửa được, chỉ thêm được <b>secondary CIDR</b>."
          ]
        },
        {
          "label": "Địa chỉ IP",
          "children": [
            {
              "label": "IP private",
              "text": "Chỉ dùng trong mạng nội bộ, không đi được trên internet. Thuộc 3 dải RFC 1918: 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16."
            },
            {
              "label": "IP public",
              "text": "Các địa chỉ còn lại, định tuyến được trên internet. IP public thường của instance đổi sau mỗi lần stop/start."
            },
            {
              "label": "Elastic IP",
              "text": "IP public <b>cố định</b> do bạn giữ trong account, không đổi khi stop/start instance. Cách gắn Elastic IP vào instance xem ở <a href=\"#ec2\">EC2</a>."
            }
          ]
        },
        {
          "label": "Subnet",
          "text": "Một <b>dải IP con</b> cắt ra từ CIDR của VPC, ví dụ VPC 10.0.0.0/16 chia thành các subnet 10.0.1.0/24, 10.0.2.0/24.",
          "list": [
            "Subnet là <b>nơi đặt tài nguyên</b>: mỗi EC2, RDS, ENI... nằm trong đúng một subnet và lấy IP private từ dải của subnet đó.",
            "Mỗi subnet nằm trong <b>đúng 1 AZ</b>, không trải nhiều AZ. Các subnet trong một VPC không trùng dải với nhau.",
            "AWS <b>giữ 5 IP</b> trong mỗi subnet (4 địa chỉ đầu và địa chỉ cuối), nên /24 dùng được <b>251</b> IP, /28 dùng được <b>11</b>.",
            "Subnet không có sẵn thuộc tính \"public\" hay \"private\". Loại subnet do route table của nó quyết định."
          ],
          "children": [
            {
              "label": "Public subnet",
              "text": "Subnet mà route table có route <b>0.0.0.0/0 → Internet Gateway</b>. Tài nguyên có IP public trong subnet này đi ra internet trực tiếp, và internet kết nối vào được nếu Security Group cho phép. Thường đặt load balancer hướng ra internet, NAT Gateway, bastion host."
            },
            {
              "label": "Private subnet",
              "text": "Subnet mà route table <b>không có</b> route tới Internet Gateway. Tài nguyên chỉ có IP private, internet không kết nối trực tiếp vào được. Muốn đi ra internet phải qua NAT Gateway đặt ở public subnet. Thường đặt app server, database, cache."
            },
            {
              "type": "table",
              "label": "So sánh public subnet và private subnet",
              "columns": ["Tiêu chí", "Public subnet", "Private subnet"],
              "rows": [
                ["Route tới Internet Gateway", "Có (0.0.0.0/0 → IGW)", "Không"],
                ["Từ internet kết nối vào", "Được, nếu có IP public và Security Group cho phép", "Không thể kết nối trực tiếp"],
                ["Đi ra internet", "Trực tiếp qua Internet Gateway", "Qua NAT Gateway, hoặc không ra được"],
                ["IP của tài nguyên", "IP private + IP public (hoặc Elastic IP)", "Chỉ IP private"],
                ["Thường đặt gì", "Load balancer hướng ra internet, NAT Gateway, bastion host", "App server, database, cache"]
              ]
            }
          ]
        }
      ]
    },
    {
      "title": "Routing",
      "items": [
        {
          "label": "Route table",
          "text": "Bảng chỉ đường của subnet: gói tin đi ra khỏi subnet sẽ tra bảng này để biết <b>đi qua đâu</b>.",
          "list": [
            "Mỗi subnet gắn <b>đúng 1 route table</b>; 1 route table gắn được nhiều subnet.",
            "Route table chỉ quyết định <b>đường đi</b>. Việc <b>cho phép hay chặn</b> là của Security Group và NACL."
          ],
          "children": [
            {
              "label": "Route",
              "text": "Một dòng trong route table, dạng <b>destination → target</b>. <b>Destination</b> là dải IP đích (CIDR); <b>target</b> là nơi chuyển gói tin tới: local, Internet Gateway, NAT Gateway, VPC Peering, Transit Gateway, Virtual Private Gateway, Gateway Endpoint. Ví dụ: 0.0.0.0/0 → igw-xxx nghĩa là \"mọi đích còn lại đi qua Internet Gateway\"."
            },
            {
              "label": "Local route",
              "text": "Route có sẵn trong mọi route table: <b>CIDR của VPC → local</b>, không xóa được. Nhờ nó, mọi subnet trong cùng VPC gửi gói tin được cho nhau, kể cả public với private."
            },
            {
              "label": "Longest prefix match",
              "text": "Quy tắc chọn route khi nhiều route cùng khớp: route <b>cụ thể nhất</b> (số sau dấu / lớn nhất) được chọn. Ví dụ route table có 10.0.0.0/16 → local và 0.0.0.0/0 → NAT: gói tin đến 10.0.5.9 đi <b>local</b>, gói tin đến 8.8.8.8 đi qua <b>NAT</b>."
            },
            {
              "label": "Main route table",
              "text": "Route table tự có khi tạo VPC, mỗi VPC một cái. Mọi subnet <b>chưa gắn rõ</b> route table nào sẽ tự dùng nó (implicit association), nên không có subnet nào \"không có route table\". Thường để private, tức không có route tới Internet Gateway."
            },
            {
              "label": "Custom route table",
              "text": "Route table do bạn tạo thêm, chỉ áp dụng cho subnet được <b>gắn tường minh</b>. Thường tạo riêng cho public subnet, có route 0.0.0.0/0 → Internet Gateway."
            }
          ]
        }
      ]
    },
    {
      "title": "Đi ra internet",
      "items": [
        {
          "label": "Internet Gateway (IGW)",
          "text": "<b>Cổng nối VPC với internet</b>, cho traffic đi cả hai chiều. Không có IGW thì không gì trong VPC ra được internet.",
          "list": [
            "Gắn vào <b>VPC</b> (mỗi VPC tối đa 1 IGW), không nằm trong subnet nào. AWS quản lý, tự HA và tự scale.",
            "Là <b>target trong route table</b> (0.0.0.0/0 → IGW), đồng thời <b>đổi địa chỉ 1:1</b> giữa IP private và IP public/Elastic IP của instance. Nhờ vậy instance có IP public trong public subnet ra internet thẳng qua IGW, không cần NAT Gateway."
          ],
          "children": [
            {
              "label": "Điều kiện để instance ra internet qua IGW",
              "list": [
                "IGW gắn vào VPC.",
                "Route table của subnet có 0.0.0.0/0 → IGW.",
                "Instance có public IPv4, Elastic IP hoặc IPv6.",
                "Security Group và NACL cho phép."
              ]
            }
          ]
        },
        {
          "label": "NAT",
          "text": "<b>Network Address Translation</b>: thiết bị NAT đứng giữa, <b>thay IP nguồn private của gói tin bằng IP public của chính nó</b> khi gói đi ra, rồi đổi ngược lại khi gói trả lời quay về. Nhờ đó máy chỉ có IP private vẫn đi ra internet được. Kết nối chỉ khởi tạo được <b>từ bên trong</b>; bên ngoài không tự mở kết nối vào được.",
          "children": [
            {
              "label": "NAT Gateway",
              "text": "Dịch vụ NAT <b>do AWS quản lý</b>, cho instance trong private subnet đi ra internet bằng IPv4, không cho chiều vào.",
              "list": [
                "Đặt trong <b>public subnet</b>, thuộc 1 AZ, <b>bắt buộc gắn Elastic IP</b>. Route table của private subnet trỏ 0.0.0.0/0 → NAT Gateway.",
                "Bản thân NAT Gateway ra internet qua <b>IGW</b>: route table của public subnet chứa nó phải có 0.0.0.0/0 → IGW. VPC không có IGW thì NAT Gateway không ra được internet.",
                "Chỉ HA <b>trong phạm vi 1 AZ</b>. Muốn chịu được sự cố AZ: <b>mỗi AZ một NAT Gateway</b> và mỗi AZ một route table trỏ tới NAT cùng AZ.",
                "Xóa NAT Gateway thì Elastic IP được gỡ ra nhưng vẫn còn trong account (vẫn tính phí nếu không dùng)."
              ]
            },
            {
              "label": "NAT Instance",
              "text": "Một <b>EC2 tự quản lý</b> chạy phần mềm NAT, đặt ở public subnet. Đây là cách cũ, trước khi có NAT Gateway. Vì là EC2 nên gắn được Security Group, làm được port forwarding và kiêm bastion host. Phải <b>tắt Source/Destination Check</b>: thuộc tính này mặc định bật, khiến EC2 chỉ nhận và gửi gói tin mà chính nó là nguồn hoặc đích, trong khi NAT instance phải chuyển tiếp gói tin của máy khác."
            },
            {
              "type": "table",
              "label": "So sánh NAT Gateway và NAT Instance",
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
                ["Source/Destination Check", "Không liên quan", "Phải <b>tắt</b>"]
              ]
            }
          ]
        },
        {
          "label": "Egress-only Internet Gateway",
          "text": "Cổng <b>chỉ cho đi ra</b> dành cho <b>IPv6</b>: instance IPv6 đi ra internet được, bên ngoài không mở kết nối vào được. Địa chỉ IPv6 trên AWS đều là public nên không dùng NAT; Egress-only IGW đóng vai trò tương đương NAT Gateway của IPv4."
        }
      ]
    },
    {
      "title": "Bảo mật mạng",
      "items": [
        {
          "label": "Stateful và stateless",
          "text": "Hai kiểu firewall, khác nhau ở việc có nhớ kết nối hay không.",
          "children": [
            {
              "label": "Stateful",
              "text": "Firewall <b>nhớ kết nối</b> đã được cho phép. Gói trả lời của kết nối đó tự được đi qua, không cần rule. Security Group là stateful."
            },
            {
              "label": "Stateless",
              "text": "Firewall <b>không nhớ</b>, xét từng gói tin riêng lẻ. Gói trả lời phải có rule cho phép riêng ở chiều ngược lại. NACL là stateless."
            },
            {
              "label": "Ephemeral port",
              "text": "Khi client mở kết nối tới server (ví dụ port 443), client tự chọn một <b>port nguồn ngẫu nhiên</b> trong dải cao <b>1024–65535</b>, và gói trả lời của server đi về đúng port đó. Firewall stateless phải có rule cho dải port này thì gói trả lời mới đi qua được."
            }
          ]
        },
        {
          "label": "Security Group (SG)",
          "text": "<b>Firewall ảo gắn vào instance</b> (chính xác là gắn vào ENI), quyết định traffic nào được vào và ra instance đó.",
          "list": [
            "<b>Stateful</b>; <b>chỉ có rule Allow</b>, cái gì không được Allow thì bị chặn. Các rule <b>cộng dồn</b>: rule này không giới hạn rule kia.",
            "Source/destination của rule là <b>CIDR IPv4/IPv6</b> (một IP = /32), <b>Security Group ID</b> (nghĩa là \"mọi tài nguyên đang gắn SG đó\"), hoặc <b>prefix list</b>. Không dùng được Internet Gateway ID, NAT Gateway ID hay instance ID.",
            "SG mới tạo: chặn mọi inbound, cho phép mọi outbound. Outbound cũng thu hẹp được (ví dụ SG web chỉ cho đi tới SG của DB trên port DB).",
            "Trong template: SecurityGroupIngress = inbound, SecurityGroupEgress = outbound."
          ]
        },
        {
          "label": "Network ACL (NACL)",
          "text": "<b>Firewall ở mức subnet</b>: mọi gói tin vào hoặc ra khỏi subnet đều đi qua NACL của subnet đó. Mỗi subnet gắn đúng 1 NACL.",
          "list": [
            "<b>Stateless</b>: phải có rule cho cả chiều đi lẫn chiều về. Chiều về dùng <b>ephemeral ports 1024–65535</b>; thiếu rule cho dải này thì kết nối không thành dù các rule khác đã mở.",
            "Có cả Allow và <b>Deny</b>. Rule đánh số, xét từ số nhỏ đến số lớn, <b>khớp rule đầu tiên thì dừng</b>; rule Deny muốn có hiệu lực phải có số nhỏ hơn rule Allow tương ứng.",
            "NACL default của VPC cho phép tất cả; NACL tự tạo chặn tất cả cho tới khi thêm rule."
          ]
        },
        {
          "type": "table",
          "label": "So sánh Security Group và NACL",
          "columns": ["Tiêu chí", "Security Group", "NACL"],
          "rows": [
            ["Bảo vệ ở mức", "Instance / ENI", "Subnet"],
            ["Trạng thái", "Stateful", "Stateless"],
            ["Loại rule", "Chỉ Allow", "Allow và Deny"],
            ["Cách xét rule", "Xét tất cả rule, cộng dồn", "Theo số thứ tự, khớp rule đầu tiên thì dừng"],
            ["Source/destination", "CIDR, Security Group ID, prefix list", "Chỉ CIDR"],
            ["Chặn một IP cụ thể", "Không làm được (không có Deny)", "Làm được bằng rule Deny"]
          ]
        },
        {
          "label": "Protocol và port",
          "children": [
            {
              "label": "ICMP",
              "text": "Giao thức mạng dùng cho <b>ping</b> và thông báo lỗi. ICMP <b>không có port</b>, nên rule cho ping phải chọn protocol ICMP chứ không phải một TCP port. SG và NACL đều phải cho phép ICMP thì mới ping được."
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
        }
      ]
    },
    {
      "title": "Gọi dịch vụ AWS không qua internet",
      "items": [
        {
          "label": "VPC Endpoint",
          "text": "Điểm kết nối cho phép tài nguyên trong VPC gọi <b>dịch vụ AWS</b> (S3, DynamoDB, SQS, KMS...) qua <b>mạng riêng của AWS</b>, không cần Internet Gateway, NAT Gateway hay IP public. Bình thường các dịch vụ này có endpoint public, nên không có VPC Endpoint thì traffic phải đi ra internet.",
          "children": [
            {
              "label": "Gateway Endpoint",
              "text": "Endpoint hoạt động bằng <b>route</b>: thêm vào route table của subnet một route có đích là dải IP của dịch vụ (prefix list), target là endpoint. Chỉ có cho <b>S3 và DynamoDB</b>, <b>miễn phí</b>."
            },
            {
              "label": "Interface Endpoint",
              "text": "Endpoint hoạt động bằng <b>ENI</b>: AWS tạo một card mạng có <b>IP private</b> ngay trong subnet của bạn, gọi dịch vụ qua tên DNS của endpoint. Có Security Group riêng, không cần sửa route table. Chạy trên nền PrivateLink, có cho hầu hết dịch vụ, tính phí theo giờ và theo GB."
            },
            {
              "type": "table",
              "label": "So sánh Gateway Endpoint và Interface Endpoint",
              "note": "S3 và DynamoDB có cả hai loại; các dịch vụ khác (SQS, SNS, KMS...) chỉ có Interface Endpoint.",
              "columns": ["Tiêu chí", "Gateway Endpoint", "Interface Endpoint"],
              "rows": [
                ["Dịch vụ", "Chỉ <b>S3 và DynamoDB</b>", "Hầu hết dịch vụ, kể cả S3 và DynamoDB"],
                ["Cách hoạt động", "Là <b>target trong route table</b>", "Tạo <b>ENI có private IP</b> trong subnet, truy cập qua DNS của endpoint, không thêm route"],
                ["Phí", "<b>Miễn phí</b>", "Phí theo giờ + phí mỗi GB"],
                ["Dùng từ on-premises (DX/VPN) hoặc VPC peering", "<b>Không</b>", "<b>Có</b> (qua private VIF hoặc VPN)"]
              ]
            },
            {
              "label": "VPC endpoint policy",
              "text": "<b>Resource policy gắn trên endpoint</b>, giới hạn bucket/action/principal nào được truy cập qua endpoint đó. Mặc định cho phép toàn bộ."
            }
          ]
        },
        {
          "label": "PrivateLink",
          "text": "Công nghệ cho phép <b>mở một service cho VPC khác qua IP private</b> mà không nối hai mạng với nhau. Interface Endpoint tới dịch vụ AWS cũng chạy trên công nghệ này.",
          "list": [
            "Chỉ mở <b>một service</b>, không nối cả mạng như peering; CIDR hai bên trùng nhau vẫn dùng được.",
            "Chỉ hỗ trợ <b>TCP</b> (không có UDP) và đi <b>một chiều</b>: consumer gọi vào provider, provider không khởi tạo kết nối ngược lại."
          ],
          "children": [
            {
              "label": "Endpoint service",
              "text": "Cách đưa service của riêng bạn (hoặc của đối tác, SaaS) lên PrivateLink: bên cung cấp đặt service sau <b>NLB</b> và tạo <b>endpoint service</b>; bên dùng tạo <b>Interface Endpoint</b> trong VPC của mình để gọi tới."
            }
          ]
        }
      ]
    },
    {
      "title": "Nối nhiều VPC và nhiều account",
      "items": [
        {
          "label": "VPC Peering",
          "text": "<b>Kết nối riêng 1–1 giữa hai VPC</b>, cùng hoặc khác account, cùng hoặc khác Region. Hai bên nói chuyện bằng IP private như trong cùng một mạng, sau khi mỗi bên thêm route tới CIDR của bên kia. CIDR hai VPC <b>không được trùng</b>.",
          "children": [
            {
              "label": "Không bắc cầu (non-transitive)",
              "text": "A peering với B, B peering với C thì A vẫn <b>không</b> đi tới C qua B được; A muốn tới C phải có peering riêng A–C. Vì vậy nối đủ n VPC cần n(n−1)/2 kết nối (full mesh). Mỗi VPC tối đa 125 peering."
            }
          ]
        },
        {
          "label": "Transit Gateway",
          "text": "<b>Router trung tâm (hub)</b> do AWS quản lý: các VPC, VPN và Direct Connect gắn vào nó (mỗi cái là một attachment) và đi tới nhau qua nó, <b>có bắc cầu</b>. Mỗi mạng chỉ cần một kết nối tới hub thay vì nối từng cặp. Một cặp VPC chỉ cần <b>một trong hai</b> (VPC Peering hoặc Transit Gateway), không cần cả hai.",
          "children": [
            {
              "label": "Shared Services VPC",
              "text": "Trong mô hình hub-and-spoke với Transit Gateway, đây là <b>một VPC dùng chung</b> chứa các thứ mọi VPC đều cần (VPC endpoints, directory service...), thay vì tạo lặp lại ở từng VPC."
            },
            {
              "label": "Transit VPC",
              "text": "Cách cũ để làm hub: một VPC trung gian chạy <b>EC2 VPN appliance tự quản lý</b>, tốn EC2 + license. Đã được Transit Gateway thay thế."
            }
          ]
        },
        {
          "label": "VPC Sharing",
          "text": "Account sở hữu VPC <b>chia sẻ subnet</b> (không phải cả VPC) cho các account khác trong cùng AWS Organizations, thông qua <b>RAM</b> (Resource Access Manager, dịch vụ chia sẻ tài nguyên giữa các account).",
          "list": [
            "Các account đó chạy EC2, RDS... ngay trong subnet được chia sẻ, nên nằm chung một VPC và giao tiếp nội bộ mà không cần peering hay Transit Gateway.",
            "Participant tạo, sửa, xóa được tài nguyên của chính mình nhưng không xem hay sửa được tài nguyên của participant khác hoặc của owner, và không sửa được VPC, subnet, route table.",
            "<b>Không tốn phí chia sẻ</b>, chỉ dùng được trong <b>cùng Region</b>."
          ]
        },
        {
          "type": "table",
          "label": "So sánh các cách nối mạng",
          "columns": ["Cách", "Bản chất", "Phí", "Đặc điểm"],
          "rows": [
            ["VPC Sharing (RAM)", "Nhiều account dùng chung subnet của một VPC", "<b>Không có phí chia sẻ</b>. Traffic trong cùng AZ miễn phí", "Chỉ cùng Region và cùng Organizations"],
            ["VPC Peering", "Kết nối 1–1 giữa hai VPC", "Không có phí theo giờ, chỉ tính phí data đi qua AZ khác", "Không bắc cầu, cần n(n−1)/2 kết nối; dùng được khác Region, khác Organizations"],
            ["Transit Gateway", "Hub nối nhiều VPC và on-premises", "Phí theo giờ cho mỗi attachment + phí mỗi GB xử lý", "Có bắc cầu, quản lý tập trung, nối được nhiều Region"],
            ["PrivateLink", "Mở một service cho VPC khác", "Phí theo giờ cho mỗi endpoint + phí mỗi GB", "Chỉ <b>một service</b>, một chiều, không nối cả mạng"]
          ]
        }
      ]
    },
    {
      "title": "Giám sát mạng",
      "items": [
        {
          "label": "VPC Flow Logs",
          "text": "Bản ghi <b>thông tin về traffic IP</b> đi qua ENI: IP nguồn/đích, port, protocol, và kết quả <b>ACCEPT hay REJECT</b>. Không ghi nội dung gói tin. Bật ở mức VPC, subnet hoặc từng ENI; gửi tới CloudWatch Logs hoặc S3."
        }
      ]
    }
  ],
  "tips": [
    {"q": "Đáp án “subnet không gắn route table nào” hoặc “subnet gắn nhiều route table xung đột”", "a": "sai."},
    {
      "q": "Biến một subnet thành public subnet",
      "a": "thêm route <b>0.0.0.0/0 → IGW</b> vào route table của subnet (và bật auto-assign public IPv4). Không có tùy chọn “loại subnet”."
    },
    {
      "q": "Tính số IP dùng được trong subnet, hoặc chọn CIDR nhỏ nhất đủ cho N instance",
      "a": "lấy 2<sup>(32 − prefix)</sup> <b>trừ 5</b>. Ví dụ cần 20 IP: /27 có 32 IP, trừ 5 còn 27 → đủ; /28 có 16 IP, trừ 5 còn 11 → không đủ."
    },
    {
      "q": "Chặn traffic giữa hai subnet trong cùng VPC",
      "a": "dùng <b>NACL</b> hoặc <b>Security Group</b>. Đáp án “xóa local route” → sai, local route không xóa được."
    },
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
    }
  ]
});
