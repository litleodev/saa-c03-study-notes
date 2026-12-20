// Elastic Load Balancing — ALB / NLB / GWLB. Schema: xem data/README.md
SAA.add("service", {
  "id": "elb",
  "name": "Elastic Load Balancing",
  "fullName": "ALB / NLB / GWLB",
  "priority": 3,
  "summary": "Dịch vụ load balancer (bộ cân bằng tải) do AWS quản lý: nhận traffic tại một điểm vào duy nhất rồi phân phối tới nhiều target (máy đích như EC2, container, địa chỉ IP) nằm trên nhiều AZ. Dịch vụ tự kiểm tra health của từng target và chỉ gửi traffic tới target còn khỏe.",
  "sections": [
    {
      "title": "Load balancer và các thành phần",
      "items": [
        {
          "label": "Load balancer",
          "text": "Thành phần đứng <b>trước một nhóm máy chủ</b>, nhận mọi request của client rồi <b>chia cho từng máy chủ phía sau</b>. Client chỉ biết một địa chỉ duy nhất là load balancer; số máy chủ phía sau tăng, giảm hoặc hỏng thì client không cần biết.",
          "list": [
            "Elastic Load Balancing (ELB) là dịch vụ load balancer do AWS quản lý, gồm ba loại: ALB, NLB và GWLB.",
            "ELB là dịch vụ <b>regional</b> (thuộc một Region): một load balancer phân phối traffic qua nhiều AZ trong một Region, không phân phối qua nhiều Region. Việc phân phối giữa nhiều Region là của Route 53 hoặc Global Accelerator.",
            "Trong mỗi AZ được bật, load balancer có một <b>load balancer node</b> (điểm nhận traffic của load balancer tại AZ đó)."
          ],
          "children": [
            {
              "label": "Internet-facing load balancer",
              "text": "Load balancer <b>hướng ra internet</b>: có IP public nên client trên internet gọi vào được. Load balancer loại này đặt ở <b>public subnet</b>, còn target (EC2, Auto Scaling group) vẫn đặt được ở <b>private subnet</b>, nhờ vậy instance không lộ ra internet."
            },
            {
              "label": "Internal load balancer",
              "text": "Load balancer <b>nội bộ</b>: chỉ có IP private, internet không gọi vào được. Chỉ client bên trong VPC hoặc mạng đã nối với VPC mới gọi được, ví dụ tầng web gọi sang tầng ứng dụng."
            },
            {
              "type": "table",
              "label": "So sánh internet-facing và internal load balancer",
              "columns": ["Tiêu chí", "Internet-facing", "Internal"],
              "rows": [
                ["IP của load balancer", "IP public", "Chỉ IP private"],
                ["Ai gọi vào được", "Client trên internet", "Chỉ client trong VPC hoặc mạng đã nối với VPC"],
                ["Subnet đặt load balancer", "Public subnet", "Private subnet"],
                ["Subnet đặt target", "Private subnet vẫn được", "Private subnet"]
              ]
            }
          ]
        },
        {
          "label": "Layer trong mô hình OSI",
          "text": "Mô hình OSI chia việc truyền dữ liệu trên mạng thành 7 tầng (layer); định nghĩa từng layer ở <a href=\"#security-services\">WAF, Shield...</a>. Mỗi loại load balancer làm việc ở một layer, và layer đó quyết định load balancer <b>đọc được thông tin gì</b> của traffic.",
          "list": [
            "<b>Layer 7</b> (HTTP, HTTPS): ALB đọc được URL path, hostname, header, query string, cookie.",
            "<b>Layer 4</b> (TCP, UDP): NLB chỉ nhìn IP và port, không hiểu nội dung bên trong kết nối.",
            "<b>Layer 3</b> (gói tin IP): GWLB chuyển nguyên cả gói tin mà không quan tâm bên trong là giao thức gì."
          ]
        },
        {
          "label": "Listener",
          "text": "Thành phần của load balancer <b>lắng nghe kết nối từ client</b> trên một protocol và một port (ví dụ HTTPS:443), rồi chuyển request tới target group. Một load balancer có thể có nhiều listener.",
          "children": [
            {
              "label": "Listener rule",
              "text": "Quy tắc của listener trên ALB, gồm <b>điều kiện</b> (path, host, header, query string...) và <b>hành động</b> (thường là chuyển tới một target group). Request khớp điều kiện của rule nào thì đi theo hành động của rule đó; không khớp rule nào thì đi theo rule mặc định."
            }
          ]
        },
        {
          "label": "Target group",
          "text": "Một <b>nhóm các target</b> cùng phục vụ một việc. Load balancer chuyển request tới target group, rồi chọn một target còn khỏe trong nhóm để gửi. Health check được cấu hình trên target group.",
          "children": [
            {
              "label": "Target",
              "text": "Một <b>đích nhận traffic</b> đã đăng ký vào target group: EC2 instance, địa chỉ IP, Lambda function (chỉ ALB) hoặc container. Load balancer không bao giờ route tới public IP hay Elastic IP của target."
            },
            {
              "label": "Target type instance",
              "text": "Kiểu target group đăng ký target bằng <b>instance ID</b>. Load balancer gửi traffic tới <b>primary private IP</b> trên primary ENI (card mạng chính) của instance."
            },
            {
              "label": "Target type ip",
              "text": "Kiểu target group đăng ký target bằng <b>địa chỉ IP private</b>. Dùng được bất kỳ private IP nào trên bất kỳ ENI nào, kể cả IP on-premises nối qua Direct Connect hoặc VPN. Nhờ vậy nhiều ứng dụng trên cùng một instance dùng chung được một port."
            },
            {
              "type": "table",
              "label": "So sánh target type instance và ip",
              "columns": ["Tiêu chí", "instance", "ip"],
              "rows": [
                ["Đăng ký target bằng", "Instance ID", "Địa chỉ IP private"],
                ["Traffic gửi tới", "Primary private IP trên primary ENI", "Bất kỳ private IP nào trên bất kỳ ENI nào"],
                ["Target on-premises (qua DX/VPN)", "Không", "Có"],
                ["Nhiều ứng dụng trên một instance dùng chung một port", "Không", "Được"]
              ]
            }
          ]
        }
      ]
    },
    {
      "title": "Các loại load balancer",
      "items": [
        {
          "label": "Application Load Balancer (ALB)",
          "text": "Load balancer hoạt động ở <b>Layer 7</b>, hiểu HTTP, HTTPS và WebSocket, nên chọn được target group dựa trên <b>nội dung request</b>.",
          "list": [
            "Routing theo path, host, header, query string.",
            "Target là EC2, IP, Lambda, container.",
            "Thường dùng cho web, API, microservices.",
            "Gắn được WAF (tường lửa cho ứng dụng web) và đăng nhập người dùng qua Cognito.",
            "<b>Không có IP tĩnh</b>, chỉ có tên DNS; IP của ALB thay đổi theo thời gian. <b>ALB không gắn được Elastic IP</b> (Auto Scaling group cũng không)."
          ]
        },
        {
          "label": "Network Load Balancer (NLB)",
          "text": "Load balancer hoạt động ở <b>Layer 4</b>, chuyển tiếp kết nối TCP, UDP, TLS mà không đọc nội dung bên trong.",
          "list": [
            "Chịu được hàng triệu request mỗi giây với độ trễ rất thấp.",
            "Thường dùng cho game, IoT, giao thức không phải HTTP, và khi đối tác cần whitelist IP.",
            "Có <b>IP tĩnh ở mỗi AZ</b>, gắn được Elastic IP.",
            "Là load balancer dùng để tạo dịch vụ PrivateLink (endpoint service).",
            "Không routing theo URL.",
            "Dù gắn được Elastic IP, NLB vẫn là dịch vụ regional: hệ thống nhiều Region thì vẫn phải quản lý nhiều NLB."
          ]
        },
        {
          "label": "Gateway Load Balancer (GWLB)",
          "text": "Load balancer hoạt động ở <b>Layer 3</b>, đưa mọi gói tin qua một nhóm <b>thiết bị bảo mật</b> (virtual appliance) rồi trả gói tin về đường cũ.",
          "list": [
            "Dùng giao thức <b>GENEVE</b> để bọc gói tin gốc và chuyển nguyên vẹn tới appliance.",
            "Thường dùng cho firewall, IDS/IPS (hệ thống phát hiện và ngăn chặn xâm nhập) của bên thứ ba.",
            "Không phải để chia tải cho ứng dụng."
          ]
        },
        {
          "type": "table",
          "label": "So sánh ALB, NLB và GWLB",
          "columns": ["Tiêu chí", "ALB", "NLB", "GWLB"],
          "rows": [
            ["Layer", "Layer 7", "Layer 4", "Layer 3"],
            ["Giao thức", "HTTP, HTTPS, WebSocket", "TCP, UDP, TLS", "Mọi gói tin IP, bọc bằng GENEVE"],
            ["Cách chuyển traffic", "Routing theo path, host, header, query string", "Chuyển tiếp kết nối, không routing theo URL", "Đưa gói tin qua thiết bị bảo mật rồi trả về đường cũ"],
            ["Địa chỉ", "<b>Không có IP tĩnh</b>, chỉ có tên DNS", "<b>IP tĩnh mỗi AZ</b>, gắn được Elastic IP", "Không phải điểm vào của ứng dụng"],
            ["Thường dùng cho", "Web, API, microservices", "Game, IoT, giao thức không phải HTTP, đối tác cần whitelist IP", "Firewall, IDS/IPS của bên thứ ba"],
            ["Tính năng riêng", "Gắn được WAF, đăng nhập qua Cognito, target là Lambda", "Tạo dịch vụ PrivateLink, hàng triệu request mỗi giây, độ trễ rất thấp", "Không dùng để chia tải cho ứng dụng"],
            ["Cross-zone load balancing mặc định", "Bật", "Tắt", "Tắt"]
          ]
        }
      ]
    },
    {
      "title": "Routing trên ALB",
      "items": [
        {
          "label": "Path-based routing",
          "text": "Cách ALB chọn target group theo <b>đường dẫn của URL</b>, ví dụ /api đi tới target group của API, /images đi tới target group phục vụ ảnh."
        },
        {
          "label": "Host-based routing",
          "text": "Cách ALB chọn target group theo <b>hostname</b> trong request (host condition), ví dụ api.example.com và shop.example.com đi tới hai target group khác nhau trên cùng một ALB.",
          "list": [
            "Hostname không phân biệt hoa thường.",
            "Ký tự <b>*</b> khớp 0 hoặc nhiều ký tự, ký tự <b>?</b> khớp đúng 1 ký tự.",
            "Rule <b>*.example.com</b> khớp test.example.com nhưng <b>không</b> khớp example.com."
          ]
        },
        {
          "label": "Weighted target groups",
          "text": "Tính năng của ALB cho một rule <b>chia traffic theo tỷ lệ phần trăm</b> giữa nhiều target group (tối đa 5 trong một action, thường gặp nhất là 2: bản cũ và bản mới). Mỗi target group có weight từ 0 đến 999. Từ 11/2025 NLB cũng hỗ trợ weighted target groups.",
          "list": [
            "Dùng để làm blue/green deployment (chạy song song bản cũ và bản mới rồi chuyển traffic sang bản mới) hoặc canary (cho một phần nhỏ traffic thử bản mới trước).",
            "Việc chia diễn ra ngay tại ALB nên không phụ thuộc DNS.",
            "Chỉ hoạt động trong một Region."
          ]
        },
        {
          "label": "Sticky sessions",
          "text": "Tính năng <b>giữ một người dùng ở cùng một target</b> qua nhiều request liên tiếp; ALB thực hiện bằng cookie.",
          "list": [
            "Cần đến khi session (dữ liệu phiên đăng nhập, giỏ hàng...) được lưu ngay trên máy chủ.",
            "Nhược điểm: tải dễ bị lệch giữa các target, và target hỏng thì session trên đó mất.",
            "Cách tốt hơn là lưu session ở ngoài máy chủ, trong ElastiCache hoặc DynamoDB, để target nào cũng phục vụ được mọi người dùng."
          ]
        }
      ]
    },
    {
      "title": "Health check, cross-zone và gỡ target",
      "items": [
        {
          "label": "Health check",
          "text": "Cơ chế load balancer <b>tự gửi request thử định kỳ tới từng target</b> để biết target còn phục vụ được không. Target không trả lời đúng bị đánh dấu unhealthy và không được nhận traffic nữa, cho tới khi trả lời đúng trở lại.",
          "list": [
            "Cấu hình trên target group: protocol, <b>port</b>, <b>path</b> và mã thành công (success code).",
            "ALB và NLB <b>chỉ dùng health check của chính nó</b>, không cấu hình để dùng EC2 status check được. Việc chọn EC2 health check hay ELB health check là cấu hình của Auto Scaling group.",
            "Security Group của target phải cho phép traffic từ load balancer, kể cả trên port health check.",
            "Path hoặc port cấu hình sai thì target bị đánh dấu unhealthy dù ứng dụng vẫn chạy bình thường."
          ]
        },
        {
          "label": "Cross-zone load balancing",
          "text": "Chế độ cho mỗi load balancer node chia traffic <b>đều cho mọi target ở tất cả AZ</b>, thay vì chỉ chia cho các target trong AZ của chính node đó.",
          "list": [
            "Khi tắt, traffic được chia đều theo AZ trước, rồi mới chia cho các target trong từng AZ. Số target giữa các AZ lệch nhau thì tải trên từng target cũng lệch.",
            "ALB luôn bật ở mức load balancer (tắt được ở từng target group). NLB và GWLB tắt mặc định.",
            "Ví dụ: 2 AZ, mỗi load balancer node nhận 50% traffic; AZ A có 1 instance, AZ B có 4 instance. <b>Tắt</b> cross-zone: instance ở AZ A nhận 50%, mỗi instance ở AZ B nhận 12,5%. <b>Bật</b> cross-zone: mỗi instance nhận 100% / 5 = 20%."
          ]
        },
        {
          "label": "Deregistration delay (connection draining)",
          "text": "Khoảng thời gian load balancer <b>chờ các request đang chạy hoàn tất</b> trước khi gỡ hẳn một target. Trong thời gian này load balancer ngừng gửi request mới tới target đó. Connection draining là tên cũ, deregistration delay là tên mới.",
          "list": [
            "Mặc định <b>300 giây</b>.",
            "Ứng dụng có request ngắn thì giảm giá trị này xuống để deploy và scale in nhanh hơn."
          ]
        }
      ]
    },
    {
      "title": "HTTPS và chứng chỉ",
      "items": [
        {
          "label": "SSL/TLS termination",
          "text": "Việc load balancer <b>giải mã HTTPS thay cho máy chủ</b>: kết nối mã hóa của client kết thúc tại load balancer, nên máy chủ phía sau không phải tốn CPU cho việc mã hóa (còn gọi là TLS offload). Load balancer dùng chứng chỉ lấy từ ACM (AWS Certificate Manager, dịch vụ cấp và quản lý chứng chỉ SSL/TLS).",
          "children": [
            {
              "label": "TLS listener trên NLB",
              "text": "Loại listener của NLB cho phép NLB <b>giải mã TLS</b> thay cho EC2 bằng chứng chỉ ACM, giống ALB. NLB vẫn <b>giữ IP nguồn của client</b>."
            }
          ]
        },
        {
          "label": "Chứng chỉ trên listener",
          "children": [
            {
              "label": "SNI (Server Name Indication)",
              "text": "Phần mở rộng của TLS, trong đó client <b>gửi tên miền muốn truy cập</b> ngay khi bắt đầu kết nối, để máy chủ chọn đúng chứng chỉ. Nhờ SNI, một listener gắn được <b>nhiều chứng chỉ</b>, nên một ALB hoặc NLB phục vụ được nhiều tên miền HTTPS."
            },
            {
              "label": "Wildcard certificate",
              "text": "Chứng chỉ cấp cho tên dạng <b>*.example.com</b>. Nó chỉ phủ các subdomain cấp một của <b>một</b> domain, không phủ domain khác."
            },
            {
              "label": "SSL/TLS security policy",
              "text": "Cấu hình của listener quy định <b>phiên bản TLS và cipher suite</b> (bộ thuật toán mã hóa) được chấp nhận. Security policy không liên quan tới số domain mà listener phục vụ."
            }
          ]
        }
      ]
    },
    {
      "title": "Bảo mật",
      "items": [
        {
          "label": "Security Group của target sau load balancer",
          "text": "Cách cấu hình để target <b>chỉ nhận traffic đi qua load balancer</b>: rule inbound trong Security Group của target lấy <b>Security Group của load balancer</b> làm source.",
          "list": [
            "Không lấy IP của ALB làm source, vì IP của ALB thay đổi theo thời gian.",
            "Không lấy CIDR của subnet chứa ALB làm source, vì như vậy mở luôn cho các tài nguyên khác trong subnet đó.",
            "ALB luôn có Security Group. NLB gắn được Security Group từ 08/2023, nhưng phải gắn ngay lúc tạo: NLB tạo không kèm Security Group thì về sau không thêm được (tạo kèm thì về sau đổi được); GWLB không có Security Group."
          ]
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
    },
    {
      "q": "Ứng dụng chạy ở nhiều Region, cần phân phối traffic giữa các Region",
      "a": "<b>Route 53</b> hoặc <b>Global Accelerator</b> đặt trước load balancer của từng Region. ELB chỉ phân phối trong một Region."
    }
  ],
  "compare": [
    {
      "name": "Global Accelerator",
      "diff": "Cung cấp IP anycast toàn cầu, đặt phía trước ALB/NLB ở nhiều region."
    }
  ]
});
