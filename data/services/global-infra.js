// Hạ tầng toàn cầu & HA — Region, Availability Zone, Edge Location. Schema: xem data/README.md
SAA.add("service", {
  "id": "global-infra",
  "name": "Hạ tầng toàn cầu & HA",
  "fullName": "Region, Availability Zone, Edge Location",
  "priority": 3,
  "summary": "Cách AWS tổ chức hạ tầng vật lý trên toàn thế giới (Region, Availability Zone, Edge Location và các dạng hạ tầng đặt gần người dùng), cùng các khái niệm nền để thiết kế một hệ thống luôn sẵn sàng, chịu được lỗi và mở rộng được.",
  "sections": [
    {
      "title": "Region, AZ và Edge Location",
      "items": [
        {
          "label": "Region",
          "text": "Một <b>khu vực địa lý</b> nơi AWS đặt hạ tầng, ví dụ us-east-1 (N. Virginia) hay ap-southeast-1 (Singapore). Mỗi Region gồm nhiều Availability Zone.",
          "list": [
            "Các Region <b>độc lập với nhau</b>: sự cố ở một Region không lan sang Region khác, và dữ liệu không tự rời khỏi Region nếu bạn không cấu hình sao chép.",
            "Phần lớn dịch vụ AWS hoạt động theo từng Region: tài nguyên tạo ở Region nào thì nằm ở Region đó.",
            "Bốn yếu tố để chọn Region: <b>yêu cầu pháp lý</b> (dữ liệu phải nằm ở đâu), <b>độ trễ</b> tới người dùng, <b>dịch vụ có sẵn</b> (không phải Region nào cũng có đủ mọi dịch vụ) và <b>giá</b> (giá khác nhau giữa các Region)."
          ]
        },
        {
          "label": "Availability Zone (AZ)",
          "text": "<b>Một hoặc nhiều data center độc lập</b> nằm trong một Region, có nguồn điện, làm mát và mạng riêng. Các AZ trong cùng Region nối với nhau bằng đường truyền <b>độ trễ thấp</b>.",
          "list": [
            "Các AZ đặt cách xa nhau về vật lý, nên một sự cố như mất điện, cháy hay ngập thường chỉ ảnh hưởng tới một AZ.",
            "Hệ thống chạy trên nhiều AZ vẫn hoạt động khi một AZ gặp sự cố. Đây là cơ sở của mọi thiết kế high availability trên AWS."
          ],
          "children": [
            {
              "label": "Tên AZ",
              "text": "Tên mà bạn nhìn thấy trong account, ví dụ us-east-1a. AWS <b>map tên AZ ngẫu nhiên theo từng account</b>, nên cùng một tên ở 2 account có thể là 2 AZ vật lý khác nhau."
            },
            {
              "label": "AZ ID",
              "text": "<b>Định danh cố định</b> của một AZ vật lý, ví dụ use1-az1, usw2-az2. AZ ID giống nhau ở mọi account, nên dùng nó để chỉ đúng cùng một AZ vật lý giữa nhiều account."
            }
          ]
        },
        {
          "label": "Edge Location",
          "text": "<b>Điểm hiện diện của AWS đặt gần người dùng cuối</b>, nằm ở nhiều thành phố trên thế giới và có số lượng nhiều hơn hẳn số Region. Edge Location không chạy ứng dụng của bạn như một Region; nó được dùng bởi <b>CloudFront</b> (lưu cache và phân phối nội dung), <b>Route 53</b> (trả lời truy vấn DNS) và <b>Global Accelerator</b> (đưa traffic của người dùng vào mạng riêng của AWS từ điểm gần nhất)."
        }
      ]
    },
    {
      "title": "Đưa AWS tới gần hơn",
      "items": [
        {
          "label": "Local Zones",
          "text": "<b>Phần mở rộng của một Region</b>, đặt gần một thành phố lớn để người dùng ở thành phố đó có độ trễ chỉ vài mili giây.",
          "list": [
            "Vẫn là hạ tầng của AWS, không nằm trong data center của bạn.",
            "Chạy được EC2, EBS và một số dịch vụ.",
            "Thường dùng cho ứng dụng phục vụ người dùng tập trung ở một thành phố: game, dựng video."
          ]
        },
        {
          "label": "Wavelength",
          "text": "Hạ tầng AWS đặt <b>trong mạng 5G của nhà mạng</b>. Traffic từ thiết bị di động tới ứng dụng không phải đi vòng ra internet, nên độ trễ cực thấp. Thường dùng cho ứng dụng di động như AR/VR, xe tự lái."
        },
        {
          "label": "Outposts",
          "text": "<b>Tủ máy chủ của AWS đặt tại data center của bạn</b>, do AWS vận hành và dùng cùng API với AWS. Thường dùng khi dữ liệu bắt buộc phải nằm tại chỗ, hoặc khi cần độ trễ thấp tới hệ thống on-premises (hệ thống đặt tại cơ sở của doanh nghiệp)."
        },
        {
          "type": "table",
          "label": "So sánh Local Zones, Wavelength và Outposts",
          "note": "Cả ba dùng khi Region gần nhất vẫn quá xa hoặc dữ liệu phải nằm tại chỗ.",
          "columns": ["Loại", "Bản chất", "Đặt ở đâu", "Thường dùng cho"],
          "rows": [
            ["Local Zones", "Phần mở rộng của Region; chạy được EC2, EBS và một số dịch vụ.", "Gần thành phố lớn, trong cơ sở của AWS.", "Người dùng ở một thành phố cần độ trễ vài mili giây: game, dựng video."],
            ["Wavelength", "Hạ tầng AWS gắn với mạng <b>5G</b>.", "Trong mạng của nhà mạng di động.", "Ứng dụng di động cần độ trễ cực thấp: AR/VR, xe tự lái."],
            ["Outposts", "Tủ máy chủ AWS, dùng cùng API với AWS.", "<b>Tại data center của bạn</b>.", "Dữ liệu bắt buộc ở tại chỗ, hoặc cần độ trễ thấp tới hệ thống on-premises."]
          ]
        }
      ]
    },
    {
      "title": "Tính sẵn sàng và chịu lỗi",
      "items": [
        {
          "label": "Single point of failure",
          "text": "Một thành phần mà <b>khi nó hỏng thì cả hệ thống ngừng</b>, vì không có thành phần nào khác thay thế. Ví dụ: ứng dụng chỉ chạy trên một EC2, hoặc database chỉ có một instance ở một AZ. Thiết kế chịu lỗi là việc loại bỏ các điểm như vậy bằng cách chạy dư (redundancy)."
        },
        {
          "label": "High Availability (HA)",
          "text": "Khả năng của hệ thống <b>tiếp tục phục vụ khi một thành phần hỏng</b>, với thời gian gián đoạn ngắn. Hệ thống HA có thể gián đoạn một lúc trong khi chuyển sang thành phần dự phòng (failover).",
          "list": [
            "Trên AWS, HA đạt được bằng cách chạy trên <b>nhiều AZ</b> (ít nhất 2).",
            "Ví dụ: ELB + Auto Scaling Group trải nhiều AZ cho tầng ứng dụng; RDS Multi-AZ (một bản standby ở AZ khác, tự failover) cho database."
          ]
        },
        {
          "label": "Fault Tolerance",
          "text": "Khả năng của hệ thống <b>tiếp tục hoạt động bình thường, không gián đoạn và không giảm năng lực</b> khi một thành phần hỏng. Fault tolerance là mức cao hơn HA: phải chạy dư đủ để phần còn lại vẫn gánh được toàn bộ tải, nên tốn chi phí hơn."
        },
        {
          "type": "table",
          "label": "So sánh High Availability và Fault Tolerance",
          "columns": ["Tiêu chí", "High Availability", "Fault Tolerance"],
          "rows": [
            ["Khi một thành phần hỏng", "Hệ thống phục hồi nhanh, có thể gián đoạn ngắn", "Hệ thống không gián đoạn"],
            ["Năng lực sau sự cố", "Có thể giảm tạm thời cho tới khi thay thế xong", "Giữ nguyên"],
            ["Mức chạy dư", "Đủ để phục hồi", "Đủ để gánh toàn bộ tải ngay cả khi mất một phần"],
            ["Chi phí", "Thấp hơn", "Cao hơn"]
          ]
        }
      ]
    },
    {
      "title": "Khả năng mở rộng",
      "items": [
        {
          "label": "Scalability",
          "text": "Khả năng của hệ thống <b>tăng năng lực xử lý khi tải tăng</b>. Có hai hướng mở rộng: vertical và horizontal.",
          "children": [
            {
              "label": "Vertical scaling (scale up)",
              "text": "Mở rộng bằng cách <b>đổi sang instance to hơn</b> (nhiều CPU, RAM hơn). Cách này có giới hạn trên là instance lớn nhất, và hệ thống vẫn chỉ nằm trên một máy."
            },
            {
              "label": "Horizontal scaling (scale out)",
              "text": "Mở rộng bằng cách <b>thêm instance</b> chạy song song, thường đứng sau một load balancer. Cách này gần như không có giới hạn trên và đồng thời tăng tính sẵn sàng, nhưng đòi hỏi ứng dụng chạy được trên nhiều máy cùng lúc."
            },
            {
              "type": "table",
              "label": "So sánh vertical scaling và horizontal scaling",
              "columns": ["Tiêu chí", "Vertical (scale up)", "Horizontal (scale out)"],
              "rows": [
                ["Cách làm", "Instance to hơn", "Thêm instance"],
                ["Giới hạn", "Kích thước instance lớn nhất", "Gần như không giới hạn"],
                ["Tính sẵn sàng", "Không tăng, vẫn là một máy", "Tăng, vì một máy hỏng thì các máy khác vẫn chạy"],
                ["Yêu cầu với ứng dụng", "Không cần thay đổi", "Ứng dụng nên stateless"]
              ]
            }
          ]
        },
        {
          "label": "Elasticity",
          "text": "Khả năng <b>tự động tăng và giảm tài nguyên theo tải thực tế</b>: thêm khi tải tăng, bớt khi tải giảm, để chỉ trả tiền cho phần đang dùng. Scalability nói về việc hệ thống mở rộng được; elasticity nói về việc mở rộng và thu hẹp đó diễn ra tự động. Auto Scaling Group là ví dụ điển hình."
        }
      ]
    },
    {
      "title": "Thiết kế ứng dụng",
      "items": [
        {
          "label": "Stateless application",
          "text": "Ứng dụng <b>không lưu trạng thái của người dùng trên chính server</b> (session, giỏ hàng, file tạm). Mọi request có thể được xử lý bởi bất kỳ instance nào, nên thêm hoặc bớt instance không làm mất dữ liệu của người dùng. Nhờ vậy ứng dụng scale ngang dễ dàng.",
          "children": [
            {
              "label": "Session store bên ngoài",
              "text": "Nơi lưu session nằm ngoài server ứng dụng, để mọi instance cùng đọc được. Trên AWS thường dùng <b>ElastiCache</b> hoặc <b>DynamoDB</b>."
            }
          ]
        },
        {
          "label": "Loose coupling",
          "text": "Cách thiết kế để các thành phần <b>phụ thuộc vào nhau ít nhất có thể</b>: một thành phần chậm hoặc hỏng không kéo theo các thành phần khác, và mỗi thành phần scale độc lập được.",
          "children": [
            {
              "label": "Giao tiếp đồng bộ",
              "text": "Bên gọi gửi request rồi <b>chờ response</b> (request/response). ELB tách client khỏi server theo kiểu này: client không cần biết server nào xử lý, nhưng ELB <b>không đệm request</b>, nên phía sau không xử lý kịp thì request thất bại."
            },
            {
              "label": "Giao tiếp bất đồng bộ",
              "text": "Bên gửi đưa message vào một thành phần trung gian rồi <b>đi tiếp, không chờ</b>; bên nhận xử lý khi sẵn sàng. Trên AWS dùng <b>SQS</b> (hàng đợi), <b>SNS</b> (publish/subscribe) hoặc <b>EventBridge</b> (event bus) đặt giữa các thành phần."
            }
          ]
        },
        {
          "label": "Managed service và serverless",
          "text": "Hai mức mà AWS nhận phần việc vận hành thay bạn. <b>Operational overhead</b> là công sức vận hành hệ thống: quản lý server, vá lỗi (patch), scale, backup.",
          "list": [
            "<b>Managed service</b>: AWS lo server, patch và scale của dịch vụ; bạn chỉ cấu hình và sử dụng.",
            "<b>Serverless</b>: bạn không thấy và không quản lý server nào; dịch vụ tự scale theo tải.",
            "Tự dựng trên EC2 thì bạn phải tự làm toàn bộ các việc đó, nên operational overhead cao hơn dịch vụ managed hoặc serverless."
          ]
        }
      ]
    }
  ],
  "tips": [
    {
      "q": "Dữ liệu không được rời khỏi quốc gia",
      "a": "<b>chọn region phù hợp</b> (+ SCP chặn region khác)."
    },
    {
      "q": "Đặt tài nguyên của nhiều account vào cùng AZ vật lý, hoặc chia sẻ subnet giữa các account",
      "a": "<b>AZ ID</b>, không dùng tên AZ."
    },
    {
      "q": "Người dùng ở một thành phố xa region cần độ trễ vài mili giây",
      "a": "<b>Local Zones</b>."
    },
    {"q": "Ứng dụng di động cần độ trễ cực thấp qua mạng 5G", "a": "<b>Wavelength</b>."},
    {
      "q": "Dùng dịch vụ AWS nhưng dữ liệu phải nằm trong data center của công ty",
      "a": "<b>Outposts</b>. Loại Local Zones."
    },
    {
      "q": "Từ khóa trong đề: “single-digit millisecond latency”, “metro area”; “5G”, “mobile edge”; “on-premises”, “data residency”",
      "a": "lần lượt là <b>Local Zones</b>; <b>Wavelength</b>; <b>Outposts</b>."
    },
    {"q": "Yêu cầu “highly available”", "a": "<b>ít nhất 2 AZ</b>."},
    {"q": "Câu hỏi “LEAST operational overhead”", "a": "<b>dịch vụ managed / serverless</b>."}
  ],
  "compare": []
});
