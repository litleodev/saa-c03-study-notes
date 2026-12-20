// Route 53 — Amazon Route 53. Schema: xem data/README.md
SAA.add("service", {
  "id": "route53",
  "name": "Route 53",
  "fullName": "Amazon Route 53",
  "priority": 3,
  "summary": "Dịch vụ DNS (hệ thống đổi tên miền thành địa chỉ IP) do AWS quản lý: lưu và trả lời các record của domain, kiểm tra health của endpoint, và chọn câu trả lời cho từng người dùng theo nhiều routing policy.",
  "sections": [
    {
      "title": "DNS và hosted zone",
      "items": [
        {
          "label": "DNS",
          "text": "<b>Domain Name System</b>: hệ thống đổi <b>tên miền</b> dễ nhớ (www.example.com) thành <b>địa chỉ IP</b> mà máy tính dùng để kết nối. Việc đổi tên thành IP gọi là phân giải (resolve).",
          "children": [
            {
              "label": "Name server",
              "text": "Máy chủ DNS <b>giữ các record của một domain</b> và trả lời câu hỏi về domain đó. Khi dùng Route 53 làm DNS cho một domain, name server của Route 53 là nơi trả lời."
            },
            {
              "label": "DNS resolver",
              "text": "Máy chủ DNS <b>đi hỏi thay cho client</b>: client gửi tên cần phân giải cho resolver, resolver lần lượt hỏi các name server rồi trả kết quả về và giữ lại (cache) kết quả đó một thời gian."
            },
            {
              "label": "Zone apex",
              "text": "<b>Tên gốc của domain</b>, không có phần subdomain phía trước, ví dụ example.com (khác với www.example.com). Còn gọi là root domain hoặc naked domain."
            }
          ]
        },
        {
          "label": "Hosted zone",
          "text": "<b>Nơi chứa toàn bộ record của một domain</b> trong Route 53, ví dụ hosted zone example.com chứa record của example.com và các subdomain của nó.",
          "list": [
            "Khi tạo hosted zone, Route 53 <b>tự động tạo</b> record NS và record SOA cho zone đó."
          ],
          "children": [
            {
              "label": "Public hosted zone",
              "text": "Hosted zone trả lời truy vấn <b>từ internet</b>, dùng cho domain công khai, ví dụ www.example.com trỏ tới ALB hoặc CloudFront. Bạn phải sở hữu domain và trỏ NS record ở registrar (nơi đăng ký domain) về các name server của Route 53."
            },
            {
              "label": "Private hosted zone",
              "text": "Hosted zone chỉ trả lời truy vấn <b>từ các VPC đã associate (liên kết) với nó</b>, dùng cho tên nội bộ, ví dụ db.internal.example.com trỏ tới IP private của RDS hoặc EC2.",
              "list": [
                "Không cần đăng ký domain, đặt tên tùy ý (ví dụ corp.local).",
                "Truy vấn đi qua <b>Route 53 Resolver</b> trong VPC.",
                "VPC phải bật <b>cả hai</b> thuộc tính <b>enableDnsSupport</b> (DNS resolution) và <b>enableDnsHostnames</b> (DNS hostnames).",
                "Associate được với VPC ở account khác, thực hiện bằng CLI hoặc API và cần authorization từ account sở hữu zone.",
                "Máy ở on-premises muốn phân giải tên trong private hosted zone thì cần Resolver Inbound Endpoint.",
                "NS record của private hosted zone không ảnh hưởng tới việc phân giải."
              ]
            },
            {
              "type": "table",
              "label": "So sánh public hosted zone và private hosted zone",
              "columns": ["Tiêu chí", "Public hosted zone", "Private hosted zone"],
              "rows": [
                ["Ai phân giải được", "Mọi người trên <b>Internet</b>", "Chỉ tài nguyên trong các <b>VPC đã associate</b> với zone"],
                ["Dùng để", "Domain công khai: www.example.com → ALB/CloudFront", "Tên nội bộ: db.internal.example.com → IP private của RDS/EC2"],
                ["Domain", "Phải sở hữu domain, trỏ NS record của registrar về Route 53", "Không cần đăng ký, đặt tên tùy ý (corp.local)"],
                ["Query đi qua", "DNS công cộng, delegation bằng NS record", "<b>Route 53 Resolver</b> trong VPC (địa chỉ VPC CIDR +2 hoặc 169.254.169.253)"],
                ["Điều kiện VPC", "Không có", "VPC phải bật <b>enableDnsSupport</b> (DNS resolution) <b>và</b> <b>enableDnsHostnames</b> (DNS hostnames)"],
                ["Từ on-premises", "Có sẵn qua Internet", "Cần <b>Resolver Inbound Endpoint</b>"],
                ["Cross-account", "Không áp dụng", "Associate được với VPC ở account khác (CLI/API, cần authorization từ account sở hữu zone)"]
              ]
            }
          ]
        },
        {
          "label": "Split-view DNS",
          "text": "Cách cấu hình tạo <b>cả public và private hosted zone cho cùng một domain</b>, để cùng một tên trả về kết quả khác nhau tùy nơi hỏi: truy vấn từ trong VPC dùng private hosted zone, truy vấn từ internet dùng public hosted zone. Còn gọi là split-horizon DNS.",
          "list": [
            "Hai hosted zone trùng namespace (trùng tên domain) là <b>hợp lệ</b>, không phải lỗi.",
            "Khi các hosted zone có namespace chồng nhau (ví dụ example.com và acme.example.com), Resolver chọn zone <b>khớp cụ thể nhất</b> (most specific match) với tên được hỏi."
          ]
        }
      ]
    },
    {
      "title": "Record",
      "items": [
        {
          "label": "Record",
          "text": "<b>Một dòng dữ liệu trong hosted zone</b>, cho biết một tên trỏ tới đâu. Mỗi record có tên, loại (type), giá trị và TTL. Ví dụ: www.example.com, loại A, giá trị 203.0.113.10.",
          "children": [
            {
              "type": "table",
              "label": "Loại record hay gặp",
              "columns": ["Record", "Trỏ từ → tới"],
              "rows": [
                ["A", "Tên → IPv4"],
                ["AAAA", "Tên → IPv6"],
                ["CNAME", "Tên → tên khác (không dùng ở zone apex)"],
                ["Alias", "Tên → tài nguyên AWS hoặc record trong cùng hosted zone (dùng được ở zone apex)"],
                ["PTR", "IP → tên (reverse DNS)"],
                ["MX", "Mail server của domain"],
                ["NS", "Name server của hosted zone"]
              ]
            },
            {
              "label": "NS record",
              "text": "Record liệt kê <b>các name server chịu trách nhiệm trả lời</b> cho hosted zone. Route 53 tạo tự động khi tạo hosted zone."
            },
            {
              "label": "SOA record",
              "text": "<b>Start of Authority</b>: record chứa thông tin quản trị của zone (name server chính, thông tin liên hệ, các thông số thời gian). Route 53 tạo tự động khi tạo hosted zone."
            }
          ]
        },
        {
          "label": "CNAME và Alias",
          "text": "Hai cách cho một tên <b>trỏ tới một tên khác</b> thay vì trỏ thẳng tới địa chỉ IP.",
          "children": [
            {
              "label": "CNAME",
              "text": "Loại record chuẩn của DNS, khai báo <b>tên này là bí danh của một tên khác</b>. CNAME trỏ được tới bất kỳ DNS name nào, kể cả domain ngoài AWS. CNAME <b>không dùng được ở zone apex</b> và có tính phí truy vấn."
            },
            {
              "label": "Alias",
              "text": "Loại record <b>riêng của Route 53</b>, trỏ một tên tới <b>tài nguyên AWS</b> (ELB, CloudFront, S3 website, API Gateway, VPC endpoint...) hoặc tới <b>record khác trong cùng hosted zone</b>.",
              "list": [
                "Dùng được ở <b>zone apex</b> (example.com).",
                "Truy vấn tới Alias record trỏ vào tài nguyên AWS được <b>miễn phí</b>.",
                "<b>Không trỏ được tới domain ngoài AWS</b>."
              ]
            },
            {
              "type": "table",
              "label": "So sánh Alias và CNAME",
              "columns": ["Tiêu chí", "Alias", "CNAME"],
              "rows": [
                ["Bản chất", "Loại record riêng của Route 53", "Loại record chuẩn của DNS"],
                ["Trỏ tới", "Tài nguyên AWS hoặc record khác trong cùng hosted zone", "Bất kỳ DNS name nào, kể cả ngoài AWS"],
                ["Dùng ở zone apex", "<b>Được</b>", "<b>Không</b>"],
                ["Phí truy vấn", "Miễn phí khi trỏ vào tài nguyên AWS", "Có phí"],
                ["Trỏ tới domain ngoài AWS", "<b>Không</b>", "<b>Được</b>"],
                ["TTL", "Dùng TTL của tài nguyên đích, không tự đặt", "Tự đặt"]
              ]
            }
          ]
        },
        {
          "label": "TTL",
          "text": "<b>Time To Live</b>: số giây mà resolver và client được phép <b>giữ lại (cache) câu trả lời DNS</b> trước khi phải hỏi lại.",
          "list": [
            "Mọi thay đổi (đổi giá trị record, đổi trọng số weighted, failover) chỉ có hiệu lực với một client khi cache của client đó hết hạn.",
            "Một số client, ví dụ ứng dụng mobile, còn giữ cache lâu hơn TTL.",
            "Thông lệ tốt: <b>hạ TTL trước khi migrate</b>, để khi đổi record thì client nhận giá trị mới nhanh hơn.",
            "Alias record không tự đặt TTL mà dùng TTL của tài nguyên đích."
          ]
        }
      ]
    },
    {
      "title": "Routing policy và health check",
      "items": [
        {
          "label": "Routing policy",
          "text": "Thiết lập của record quyết định Route 53 <b>trả lời truy vấn DNS bằng giá trị nào</b> khi cùng một tên có nhiều record. Route 53 chỉ trả lời câu hỏi DNS; traffic thật không đi qua Route 53.",
          "children": [
            {
              "label": "Simple",
              "text": "Policy trả về một hoặc nhiều giá trị, <b>không có điều kiện</b> nào. Thường dùng khi chỉ có một tài nguyên. Không gắn được health check."
            },
            {
              "label": "Weighted",
              "text": "Policy chia traffic theo <b>trọng số</b> gán cho từng record (ví dụ 90/10). Thường dùng cho canary, blue/green, A/B test. Policy này chia theo tỷ lệ, không quan tâm người dùng ở đâu."
            },
            {
              "label": "Latency",
              "text": "Policy chọn Region có <b>độ trễ mạng thấp nhất</b> với người dùng. Thường dùng cho ứng dụng chạy ở nhiều Region và ưu tiên tốc độ. Policy dựa trên độ trễ đo được, không phải khoảng cách: Region gần nhất chưa chắc là Region nhanh nhất."
            },
            {
              "label": "Failover",
              "text": "Policy trả về record <b>primary</b>; khi health check của primary báo lỗi thì chuyển sang trả về record <b>secondary</b>. Thường dùng cho DR (khôi phục sau thảm họa) kiểu active-passive. Record primary bắt buộc có health check."
            },
            {
              "label": "Geolocation",
              "text": "Policy chọn theo <b>người dùng ở đâu</b>: châu lục, quốc gia, hoặc bang của Mỹ. Thường dùng để phục vụ nội dung theo ngôn ngữ hoặc giới hạn theo luật từng nước. Đây là luật cứng theo lãnh thổ. Nên có một record Default cho các vị trí không xác định được."
            },
            {
              "label": "Geoproximity",
              "text": "Policy chọn theo <b>khoảng cách</b> giữa người dùng và tài nguyên, có thể chỉnh bằng giá trị <b>bias</b>: bias dương (1 tới 99) mở rộng vùng phục vụ của một tài nguyên, bias âm (-1 tới -99) thu hẹp vùng đó. Thường dùng khi muốn dồn thêm traffic (shift traffic) sang một Region."
            },
            {
              "label": "Multivalue answer",
              "text": "Policy trả về <b>tối đa 8 giá trị còn khỏe</b>, chọn ngẫu nhiên. Thường dùng để phân tải đơn giản ở mức DNS. Khác Simple ở chỗ có health check. Không thay thế được ELB."
            },
            {
              "label": "IP-based",
              "text": "Policy chọn theo <b>dải IP (CIDR) của người dùng</b> do bạn khai báo. Thường dùng khi biết trước dải IP, ví dụ đưa khách của một nhà mạng tới endpoint riêng. Policy dựa trên danh sách IP của bạn, không phải vị trí do AWS suy ra."
            },
            {
              "type": "table",
              "label": "So sánh các routing policy",
              "columns": ["Policy", "Chọn câu trả lời theo", "Thường dùng cho", "Lưu ý"],
              "rows": [
                ["Simple", "Không có điều kiện", "Chỉ có một tài nguyên", "Không gắn được health check"],
                ["Weighted", "Trọng số (ví dụ 90/10)", "Canary, blue/green, A/B test", "Không quan tâm người dùng ở đâu"],
                ["Latency", "Độ trễ mạng thấp nhất tới Region", "Ứng dụng nhiều Region, ưu tiên tốc độ", "Theo độ trễ đo được, không theo khoảng cách"],
                ["Failover", "Tình trạng health của primary", "DR active-passive", "Primary bắt buộc có health check"],
                ["Geolocation", "Vị trí người dùng: châu lục, quốc gia, bang của Mỹ", "Nội dung theo ngôn ngữ, giới hạn theo luật", "Nên có record Default"],
                ["Geoproximity", "Khoảng cách tới tài nguyên, chỉnh bằng bias", "Dồn thêm traffic sang một Region", "Bias từ -99 tới 99"],
                ["Multivalue answer", "Ngẫu nhiên trong các giá trị còn khỏe", "Phân tải đơn giản ở mức DNS", "Tối đa 8 giá trị; không thay thế được ELB"],
                ["IP-based", "Dải IP (CIDR) của người dùng do bạn khai báo", "Biết trước dải IP của người dùng", "Không dựa trên vị trí do AWS suy ra"]
              ]
            }
          ]
        },
        {
          "label": "Health check",
          "text": "Cơ chế Route 53 <b>định kỳ kiểm tra một endpoint có còn hoạt động không</b>. Record gắn với health check đang báo unhealthy sẽ bị loại khỏi câu trả lời DNS.",
          "list": [
            "Health check có thể kiểm tra trực tiếp một endpoint, hoặc theo dõi trạng thái của một CloudWatch alarm.",
            "Kết hợp với Failover routing để tự chuyển sang secondary khi primary hỏng."
          ]
        },
        {
          "label": "Active-passive và active-active",
          "text": "Hai mô hình dùng DNS để chịu lỗi khi có nhiều endpoint.",
          "children": [
            {
              "label": "Active-passive",
              "text": "Mô hình <b>chỉ primary phục vụ</b>, secondary đứng chờ và chỉ nhận traffic khi primary hỏng. Trong Route 53 đây chính là <b>Failover routing</b>."
            },
            {
              "label": "Active-active",
              "text": "Mô hình <b>mọi endpoint cùng phục vụ</b>, endpoint nào hỏng thì bị loại ra. Trong Route 53, mô hình này làm bằng Weighted, Latency, Multivalue, Geolocation... <b>kèm health check</b>: record unhealthy bị loại khỏi câu trả lời. Route 53 <b>không có</b> policy nào tên là active-active failover."
            }
          ]
        }
      ]
    },
    {
      "title": "Route 53 Resolver",
      "items": [
        {
          "label": "Route 53 Resolver",
          "text": "<b>DNS resolver có sẵn trong mỗi VPC</b>, trả lời truy vấn DNS của các tài nguyên trong VPC đó: tên trong private hosted zone, tên DNS nội bộ của VPC và tên công khai trên internet. Resolver nằm ở địa chỉ <b>VPC CIDR +2</b> (ví dụ 10.0.0.2 với VPC 10.0.0.0/16) hoặc <b>169.254.169.253</b>."
        },
        {
          "label": "Resolver endpoint",
          "text": "Điểm kết nối trong VPC cho phép <b>phân giải DNS hybrid</b>, tức phân giải tên qua lại giữa on-premises và VPC, qua Direct Connect hoặc VPN. Chỉ có 2 loại endpoint: inbound và outbound.",
          "children": [
            {
              "label": "Inbound endpoint",
              "text": "Endpoint nhận truy vấn <b>từ on-premises đi vào VPC</b>: DNS server ở on-premises forward truy vấn tới endpoint này để hỏi DNS của VPC, nhờ đó phân giải được tên trong private hosted zone."
            },
            {
              "label": "Outbound endpoint",
              "text": "Endpoint gửi truy vấn <b>từ VPC đi ra DNS on-premises</b>. Outbound endpoint luôn đi kèm Resolver rule, vì rule quyết định truy vấn nào được chuyển đi."
            },
            {
              "label": "Resolver rule",
              "text": "Quy tắc forward có điều kiện (forwarding rule): truy vấn cho <b>một domain cụ thể</b> được chuyển qua outbound endpoint tới DNS server on-premises. Nếu một forwarding rule và một private hosted zone cùng một domain thì <b>Resolver rule được ưu tiên</b>: truy vấn bị chuyển về on-premises thay vì dùng private hosted zone."
            },
            {
              "type": "table",
              "label": "So sánh inbound endpoint và outbound endpoint",
              "columns": ["Tiêu chí", "Inbound endpoint", "Outbound endpoint"],
              "rows": [
                ["Chiều truy vấn", "On-premises → VPC", "VPC → on-premises"],
                ["Ai hỏi", "Máy ở on-premises", "Tài nguyên trong VPC (ví dụ EC2)"],
                ["Phân giải được", "Tên trong private hosted zone và DNS của VPC", "Tên do DNS server on-premises quản lý"],
                ["Cần thêm", "DNS on-premises forward tới endpoint", "<b>Resolver rule</b>"]
              ]
            }
          ]
        }
      ]
    }
  ],
  "tips": [
    {"q": "Trỏ domain gốc (example.com) tới ALB", "a": "<b>Alias</b>."},
    {
      "q": "Chuyển apex example.com sang www.example.com, rẻ nhất",
      "a": "<b>Alias</b> trỏ tới record www trong cùng hosted zone. Loại CNAME, MX, NS."
    },
    {
      "q": "Subdomain trỏ tới hostname <b>không thuộc AWS</b> (vd app.provider.com)",
      "a": "<b>CNAME</b>."
    },
    {
      "q": "Đã đổi record mà user vẫn vào đích cũ",
      "a": "<b>TTL</b> chưa hết. Lần sau hạ TTL trước khi chuyển đổi."
    },
    {
      "q": "Blue/green bằng Weighted bị DNS cache (TTL, client mobile), cần chuyển nhanh toàn cầu",
      "a": "<b>Global Accelerator</b>."
    },
    {"q": "Chia dần 10% traffic sang phiên bản mới", "a": "<b>Weighted</b>."},
    {"q": "Nội dung khác nhau theo quốc gia hoặc yêu cầu pháp lý", "a": "<b>Geolocation</b>."},
    {"q": "Người dùng toàn cầu tới region có độ trễ thấp nhất", "a": "<b>Latency-based</b>."},
    {
      "q": "Mở rộng/thu hẹp vùng địa lý phục vụ, dồn bớt user sang region lân cận (“bias”)",
      "a": "<b>Geoproximity</b>. Loại Geolocation."
    },
    {
      "q": "Trả về nhiều IP và tự loại IP lỗi mà không dùng ELB",
      "a": "<b>Multivalue answer</b>."
    },
    {"q": "DR active-passive", "a": "<b>Failover routing</b> + health check."},
    {
      "q": "Website sau ALB, khi sập thì chuyển sang <b>trang lỗi tĩnh trên S3</b>",
      "a": "<b>Failover routing</b> (primary ALB có health check, secondary S3 website). Đáp án “active-active failover policy” → sai."
    },
    {
      "q": "Private hosted zone đã associate với VPC nhưng không resolve",
      "a": "bật <b>enableDnsHostnames</b> + <b>enableDnsSupport</b>."
    },
    {
      "q": "Cùng domain, trong VPC nhận IP private, ngoài Internet nhận IP public",
      "a": "<b>split-view DNS</b> (public + private hosted zone cùng tên)."
    },
    {
      "q": "Public/private hosted zone trùng hoặc chồng namespace",
      "a": "hợp lệ, Resolver chọn zone khớp cụ thể nhất. Đáp án “query bị unresolved” → sai."
    },
    {
      "q": "Server on-premises phân giải tên trong private hosted zone (DNS on-prem forward tới Resolver)",
      "a": "<b>Resolver Inbound Endpoint</b>."
    },
    {
      "q": "EC2 phân giải tên on-premises (Resolver forward có điều kiện về on-prem)",
      "a": "<b>Outbound Endpoint + Resolver rule</b>. Loại “universal endpoint” (không tồn tại), private hosted zone chép record on-prem (phải chép record bằng tay, không thay được Outbound)."
    },
    {
      "text": "Chọn routing policy: xác định đề muốn chọn đích theo <b>tỷ lệ</b> (Weighted), theo <b>tốc độ</b> (Latency), theo <b>vị trí</b> (Geolocation, Geoproximity), hay theo <b>tình trạng sống/chết</b> (Failover)."
    },
    {
      "text": "Chọn loại hosted zone: xác định ai cần phân giải tên này, người dùng Internet (public hosted zone) hay chỉ tài nguyên trong VPC (private hosted zone)."
    }
  ],
  "compare": [
    {
      "name": "Public vs Private hosted zone",
      "diff": "Public: phân giải từ Internet, cần sở hữu domain. Private: chỉ trong VPC đã associate, cần bật DNS hostnames + DNS resolution trên VPC."
    },
    {
      "name": "Global Accelerator",
      "diff": "Failover nhanh hơn vì không phụ thuộc cache DNS (TTL)."
    }
  ]
});
