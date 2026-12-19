// Route 53 — Amazon Route 53. Schema: xem data/README.md
SAA.add("service", {
  "id": "route53",
  "name": "Route 53",
  "fullName": "Amazon Route 53",
  "priority": 3,
  "summary": "DNS được quản lý, có health check và nhiều chính sách routing.",
  "sections": [
    {
      "title": "Record, Alias và TTL",
      "items": [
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
          "label": "Alias vs CNAME",
          "list": [
            "<b>Alias</b> trỏ tới tài nguyên AWS (ELB, CloudFront, S3 website, API Gateway, VPC endpoint...) hoặc tới <b>record khác trong cùng hosted zone</b>, miễn phí truy vấn và dùng được ở <b>zone apex</b> (example.com); CNAME thì không.",
            "<b>Alias không trỏ được tới domain ngoài AWS</b>; CNAME trỏ được tới bất kỳ DNS name nào (có phí truy vấn)."
          ]
        },
        {
          "label": "NS và SOA",
          "text": "được Route 53 <b>tạo tự động</b> khi tạo hosted zone. Với private hosted zone, NS record không ảnh hưởng tới việc phân giải."
        },
        {
          "label": "TTL của record",
          "list": [
            "Resolver và client cache câu trả lời DNS trong thời gian TTL, nên mọi thay đổi (đổi record, weighted, failover) chỉ có hiệu lực khi cache hết hạn; một số client (vd mobile) còn giữ cache lâu hơn TTL.",
            "Best practice: <b>hạ TTL trước khi migrate</b>.",
            "Alias record không tự đặt TTL mà dùng TTL của tài nguyên đích.",
            "Cần chuyển traffic tức thì, không phụ thuộc DNS cache → Global Accelerator."
          ]
        }
      ]
    },
    {
      "title": "Routing policies và health check",
      "items": [
        {
          "type": "table",
          "label": "Routing policies",
          "note": "Hỏi: đề muốn chọn đích theo tỷ lệ, theo tốc độ, theo vị trí, hay theo tình trạng sống/chết?",
          "columns": ["Chính sách", "Cách hoạt động", "Dùng khi", "Phân biệt"],
          "rows": [
            ["Simple", "Trả về một hoặc nhiều giá trị, không có điều kiện.", "Chỉ có một tài nguyên.", "Không gắn được health check."],
            ["Weighted", "Chia traffic theo trọng số (ví dụ 90/10).", "Canary, blue/green, A/B test.", "Chia theo tỷ lệ, không quan tâm người dùng ở đâu."],
            ["Latency", "Chọn region có độ trễ mạng thấp nhất với người dùng.", "Ứng dụng nhiều region, ưu tiên tốc độ.", "Dựa trên độ trễ đo được, không phải khoảng cách: region gần nhất chưa chắc nhanh nhất."],
            ["Failover", "Trả về primary; health check báo lỗi thì chuyển sang secondary.", "DR active-passive.", "Primary bắt buộc có health check."],
            ["Geolocation", "Chọn theo <b>người dùng ở đâu</b> (châu lục, quốc gia, bang của Mỹ).", "Nội dung theo ngôn ngữ, giới hạn theo luật từng nước.", "Luật cứng theo lãnh thổ. Nên có bản ghi Default cho vị trí không xác định."],
            ["Geoproximity", "Chọn theo <b>khoảng cách</b> giữa người dùng và tài nguyên; chỉnh <b>bias</b>: dương (1 tới 99) mở rộng, âm (-1 tới -99) thu hẹp vùng phục vụ.", "Muốn dồn thêm traffic sang một region.", "Đề nhắc tới \"bias\" hoặc \"shift traffic\" giữa các vùng thì chọn loại này."],
            ["Multivalue answer", "Trả về tối đa 8 giá trị còn khỏe, chọn ngẫu nhiên.", "Phân tải đơn giản ở mức DNS.", "Khác Simple ở chỗ có health check. Không thay thế được ELB."],
            ["IP-based", "Chọn theo dải IP (CIDR) của người dùng do bạn khai báo.", "Biết trước dải IP, ví dụ đưa khách của một nhà mạng tới endpoint riêng.", "Dựa trên danh sách IP của bạn, không phải vị trí AWS suy ra."]
          ]
        },
        {
          "label": "Health checks",
          "list": [
            "Kết hợp với Failover routing; có thể theo dõi CloudWatch alarm.",
            "Failover routing là <b>active-passive</b>. Route 53 <b>không có</b> policy tên active-active failover.",
            "Active-active = dùng Weighted, Latency, Multivalue, Geolocation... <b>kèm health check</b>, record unhealthy bị loại khỏi câu trả lời."
          ]
        }
      ]
    },
    {
      "title": "Hosted zone: public, private, split-view",
      "items": [
        {
          "type": "table",
          "label": "Public hosted zone vs Private hosted zone",
          "note": "Hỏi: ai cần phân giải tên này, người dùng Internet hay chỉ tài nguyên trong VPC?",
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
        },
        {
          "label": "Split-view DNS",
          "list": [
            "Tạo cả public và private hosted zone cho <b>cùng một domain</b>. Query từ trong VPC dùng private zone, từ Internet dùng public zone.",
            "Trùng namespace là <b>hợp lệ</b>, không phải lỗi. Khi các hosted zone có namespace chồng nhau (vd example.com và acme.example.com), Resolver chọn zone <b>khớp cụ thể nhất</b> (most specific match)."
          ]
        }
      ]
    },
    {
      "title": "DNS hybrid: Route 53 Resolver",
      "items": [
        {
          "label": "Route 53 Resolver endpoints",
          "text": "phân giải DNS hybrid giữa on-premises và VPC. Chỉ có 2 loại endpoint:",
          "list": [
            "<b>Inbound</b>: on-prem → hỏi DNS của VPC.",
            "<b>Outbound</b> + <b>Resolver rule</b>: VPC → chuyển query về DNS on-prem."
          ]
        },
        {
          "label": "Resolver rule vs private hosted zone",
          "text": "nếu một <b>Resolver forwarding rule</b> và một private hosted zone cùng một domain, <b>Resolver rule được ưu tiên</b>: query bị chuyển về on-premises thay vì dùng private zone."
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
