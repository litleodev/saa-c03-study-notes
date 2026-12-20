// EC2 — Amazon Elastic Compute Cloud. Schema: xem data/README.md
SAA.add("service", {
  "id": "ec2",
  "name": "EC2",
  "fullName": "Amazon Elastic Compute Cloud",
  "priority": 3,
  "summary": "Dịch vụ cho thuê máy chủ ảo (instance) trên AWS: bạn chọn cấu hình CPU, RAM, ổ đĩa, mạng và hệ điều hành, toàn quyền quản trị máy đó và trả tiền theo thời gian dùng. Đây là nền tảng tính toán mà nhiều dịch vụ khác (Auto Scaling, ELB, ECS...) dựa vào.",
  "sections": [
    {
      "title": "Instance và họ instance",
      "items": [
        {
          "label": "Instance",
          "text": "Một <b>máy chủ ảo</b> chạy trên máy chủ vật lý của AWS. Bạn chọn cấu hình phần cứng và hệ điều hành, tự quản trị hệ điều hành đó, và trả tiền theo thời gian instance chạy.",
          "list": [
            "Mỗi instance nằm trong một subnet của <a href=\"#vpc\">VPC</a>, tức thuộc đúng 1 AZ (Availability Zone, một cụm data center trong Region).",
            "Mỗi instance được tạo ra từ một AMI (ảnh mẫu chứa hệ điều hành) và có một instance type (cấu hình phần cứng)."
          ]
        },
        {
          "label": "Instance type",
          "text": "Một <b>cấu hình phần cứng định sẵn</b> của instance: số vCPU (CPU ảo cấp cho instance), dung lượng RAM, loại ổ đĩa và băng thông mạng.",
          "list": [
            "Cách đọc tên, ví dụ <b>m7g.large</b>: chữ cái đầu là họ instance (m → họ M), số là thế hệ (7), chữ cái sau là đặc tính bổ sung (g = chip AWS Graviton), phần sau dấu chấm là kích cỡ (large)."
          ]
        },
        {
          "label": "Họ instance",
          "text": "Nhóm các instance type có <b>cùng tỉ lệ tài nguyên</b> (CPU so với RAM, có ổ đĩa cục bộ hay GPU hay không), được thiết kế cho một kiểu workload (khối lượng công việc). Chữ cái đầu trong tên instance type cho biết họ.",
          "children": [
            {
              "label": "Instance burstable và CPU credit",
              "text": "Họ <b>T</b> là instance burstable: CPU chỉ được đảm bảo ở một <b>mức nền thấp</b>, nhưng tăng vọt (burst) lên cao hơn được trong thời gian ngắn nhờ <b>CPU credit</b>.",
              "list": [
                "Instance <b>tích CPU credit</b> lúc rảnh (dùng CPU dưới mức nền) và <b>tiêu credit</b> khi tải tăng vọt.",
                "Dùng CPU cao liên tục thì cạn credit: instance bị hạ về mức nền, hoặc bị tính thêm phí nếu bật chế độ <b>Unlimited</b>."
              ]
            },
            {
              "type": "table",
              "label": "So sánh các họ instance",
              "columns": ["Họ", "Đặc điểm", "Thường dùng cho", "Lưu ý"],
              "rows": [
                ["T (burstable)", "CPU có mức nền thấp; tích CPU credit lúc rảnh, tiêu credit khi tải tăng vọt.", "Web nhỏ, dev/test, tải thấp và thỉnh thoảng tăng vọt.", "CPU cao liên tục sẽ cạn credit: bị hạ về mức nền, hoặc tính thêm phí ở chế độ Unlimited. Tải như vậy hợp với họ M hoặc C hơn."],
                ["M (general purpose)", "CPU và RAM cân bằng (khoảng 4 GB RAM mỗi vCPU).", "App server, backend, database vừa và nhỏ.", "CPU ổn định, không phụ thuộc credit như T."],
                ["C (compute optimized)", "Nhiều CPU so với RAM (khoảng 2 GB RAM mỗi vCPU).", "Batch, HPC, game server, encode video.", "Hợp với tải nghẽn ở CPU. Tải nghẽn ở RAM thì hợp với họ R."],
                ["R, X (memory optimized)", "Nhiều RAM so với CPU (R khoảng 8 GB mỗi vCPU, X cao hơn nữa).", "Database lớn, cache in-memory, phân tích dữ liệu trong RAM; X cho SAP HANA.", "Tối ưu RAM, không phải tốc độ ổ đĩa."],
                ["I, D (storage optimized)", "Ổ đĩa cục bộ (instance store): I dùng SSD NVMe, D dùng HDD dung lượng lớn.", "I: NoSQL, OLTP cần IOPS rất cao. D: HDFS, xử lý file lớn tuần tự.", "Dữ liệu trên ổ cục bộ mất khi stop/terminate, nên cần replication hoặc backup."],
                ["P, G, Trn, Inf (accelerated)", "Có GPU (P, G) hoặc chip ML của AWS (Trn, Inf).", "P, Trn: train ML. G: đồ họa, inference. Inf: inference chi phí thấp.", "Chỉ có ích khi workload thật sự dùng được GPU hoặc chip ML."]
              ]
            }
          ]
        }
      ]
    },
    {
      "title": "Hình thức mua",
      "items": [
        {
          "label": "On-Demand",
          "text": "Hình thức mua mặc định: <b>trả theo thời gian instance chạy</b>, không cam kết và không trả trước, bật hoặc tắt lúc nào cũng được.",
          "list": [
            "Đa số hệ điều hành tính tiền theo giây, tối thiểu 60 giây.",
            "Không có giảm giá và <b>không đảm bảo luôn còn capacity</b> (phần cứng còn trống của AWS cho instance type đó trong AZ) để khởi động instance.",
            "Thường dùng cho workload ngắn hạn, khó đoán, không được gián đoạn, và cho ứng dụng mới chưa biết mức dùng."
          ]
        },
        {
          "label": "Reserved Instance (RI)",
          "text": "Khoản <b>cam kết dùng một cấu hình instance trong 1 hoặc 3 năm</b> để đổi lấy giá thấp hơn On-Demand. RI không phải là một instance riêng: nó là mức giảm giá tự áp vào các instance đang chạy khớp với cấu hình đã cam kết.",
          "list": [
            "Ba cách thanh toán: trả trước toàn bộ (All Upfront), trả trước một phần (Partial Upfront) hoặc không trả trước (No Upfront).",
            "Thường dùng cho tải ổn định, chạy liên tục suốt kỳ hạn (ví dụ database)."
          ],
          "children": [
            {
              "label": "Standard Reserved Instance",
              "text": "Loại RI <b>giảm nhiều nhất, tới 72%</b> so với On-Demand, nhưng <b>không đổi được họ instance</b> trong suốt kỳ hạn. Bán lại được trên RI Marketplace. Hợp khi biết chắc họ instance sẽ dùng trong cả kỳ hạn."
            },
            {
              "label": "Convertible Reserved Instance",
              "text": "Loại RI <b>đổi được họ instance, hệ điều hành và tenancy</b> trong kỳ hạn; giảm tới 66%. Linh hoạt hơn Standard nhưng giảm ít hơn và <b>không bán lại được</b>. Hợp khi tải ổn định nhưng có thể cần đổi loại instance."
            },
            {
              "label": "Zonal RI và Regional RI",
              "text": "Hai phạm vi áp dụng của RI. <b>Zonal RI</b> gắn với 1 AZ và <b>có giữ capacity</b> trong AZ đó. <b>Regional RI</b> áp dụng cho cả Region nhưng <b>không giữ capacity</b>."
            },
            {
              "label": "RI Marketplace",
              "text": "Chợ của AWS để <b>bán lại Standard RI</b> chưa dùng hết kỳ hạn cho khách hàng khác. Convertible RI không bán được ở đây."
            },
            {
              "label": "Scheduled Reserved Instance",
              "text": "Loại RI theo <b>khung giờ định kỳ</b> (ví dụ vài giờ mỗi ngày hoặc mỗi tuần). <b>Đã ngừng bán</b> cho khách mới. Hiện nay job theo lịch dùng EventBridge Scheduler (dịch vụ hẹn giờ chạy tác vụ) + On-Demand hoặc Lambda; cần giữ capacity thì dùng On-Demand Capacity Reservation."
            },
            {
              "type": "table",
              "label": "So sánh Standard RI và Convertible RI",
              "columns": ["Tiêu chí", "Standard RI", "Convertible RI"],
              "rows": [
                ["Giảm tối đa so với On-Demand", "72%", "66%"],
                ["Đổi họ instance, hệ điều hành, tenancy", "Không", "Có"],
                ["Bán lại trên RI Marketplace", "Có", "Không"],
                ["Hợp với", "Tải ổn định, biết chắc họ instance trong suốt kỳ hạn", "Tải ổn định nhưng có thể cần đổi loại instance"]
              ]
            }
          ]
        },
        {
          "label": "Savings Plans",
          "text": "Khoản <b>cam kết chi một số tiền mỗi giờ (USD/giờ) trong 1 hoặc 3 năm</b> để đổi lấy giá thấp hơn On-Demand. Khác với RI, cam kết tính bằng tiền chứ không gắn với một cấu hình instance cụ thể. Savings Plans <b>không giữ capacity</b>.",
          "list": [
            "Hai loại áp dụng cho EC2: <b>Compute Savings Plans</b> (mọi họ instance, mọi Region, cả Fargate và Lambda; giảm tới 66%) và <b>EC2 Instance Savings Plans</b> (một họ instance trong một Region, chỉ EC2; giảm tới 72%).",
            "Định nghĩa đầy đủ các loại Savings Plans (kể cả SageMaker và Database) và bảng so sánh nằm ở trang <a href=\"#cost\">Tối ưu chi phí</a>."
          ]
        },
        {
          "label": "Spot Instance",
          "text": "Instance chạy trên <b>capacity EC2 đang dư</b> của AWS, giá giảm tới 90% so với On-Demand, nhưng AWS có thể thu hồi lại, báo trước 2 phút. Chi tiết ở mục Spot Instance bên dưới."
        },
        {
          "label": "On-Demand Capacity Reservation",
          "text": "Cách <b>giữ chỗ capacity</b> cho một instance type trong <b>một AZ cụ thể</b>, để chắc chắn khởi động được instance khi cần. Không cần cam kết 1 hoặc 3 năm: tạo và hủy lúc nào cũng được.",
          "list": [
            "Tự nó <b>không giảm giá</b>: trả giá On-Demand cho phần capacity đã giữ, kể cả khi không chạy instance nào.",
            "Kết hợp được với Savings Plans hoặc Regional RI để được giảm giá.",
            "Thường dùng khi phải chắc chắn có capacity: sự kiện lớn, dự phòng DR (disaster recovery, khôi phục sau thảm họa)."
          ]
        },
        {
          "type": "table",
          "label": "So sánh các hình thức mua",
          "note": "Mức giảm là mức tối đa, so với giá On-Demand.",
          "columns": ["Hình thức", "Cam kết", "Giảm tối đa", "Giữ capacity", "Có thể bị gián đoạn"],
          "rows": [
            ["On-Demand", "Không", "Không giảm", "Không", "Không"],
            ["Standard RI", "1 hoặc 3 năm, một cấu hình instance", "72%", "Chỉ loại Zonal", "Không"],
            ["Convertible RI", "1 hoặc 3 năm, đổi được họ instance", "66%", "Chỉ loại Zonal", "Không"],
            ["Compute Savings Plans", "1 hoặc 3 năm, tính bằng USD/giờ", "66%", "Không", "Không"],
            ["EC2 Instance Savings Plans", "1 hoặc 3 năm, tính bằng USD/giờ, một họ trong một Region", "72%", "Không", "Không"],
            ["Spot", "Không", "90%", "Không", "<b>Có</b>, báo trước 2 phút"],
            ["On-Demand Capacity Reservation", "Không", "Không giảm", "<b>Có</b>, trong một AZ", "Không"]
          ]
        }
      ]
    },
    {
      "title": "Tenancy",
      "items": [
        {
          "label": "Tenancy",
          "text": "Thuộc tính cho biết instance chạy trên <b>phần cứng dùng chung hay phần cứng dành riêng</b>. Có ba giá trị: <b>shared</b> (mặc định), <b>dedicated</b> (Dedicated Instance) và <b>host</b> (Dedicated Host).",
          "children": [
            {
              "label": "Shared tenancy",
              "text": "Kiểu mặc định: instance của bạn chạy trên máy chủ vật lý <b>dùng chung</b> với instance của các account AWS khác, được cách ly với nhau bằng lớp ảo hóa."
            },
            {
              "label": "Dedicated Instance",
              "text": "Instance chạy trên phần cứng <b>không dùng chung với account AWS khác</b>. Bạn không thấy socket/core và không chọn được máy vật lý, nên không hợp với license tính theo socket/core. Dùng khi chỉ cần cách ly phần cứng với khách hàng khác."
            },
            {
              "label": "Dedicated Host",
              "text": "Một <b>máy chủ vật lý thuê trọn</b> cho riêng bạn: bạn thấy được socket/core của máy và kiểm soát instance nằm trên máy nào.",
              "list": [
                "Dùng cho license có sẵn tính theo socket/core (BYOL) và cho yêu cầu tuân thủ (compliance).",
                "Tính tiền <b>theo host</b>, thường là lựa chọn đắt nhất.",
                "Không kết hợp với Spot và không giúp giảm gián đoạn của Spot."
              ]
            },
            {
              "label": "BYOL (Bring Your Own License)",
              "text": "Mô hình <b>mang license phần mềm đã mua sẵn</b> (ví dụ Windows Server, SQL Server, Oracle) lên AWS dùng tiếp thay vì mua license mới kèm instance. License tính theo socket hoặc core vật lý cần Dedicated Host, vì chỉ ở đó bạn mới thấy socket/core."
            },
            {
              "type": "table",
              "label": "So sánh Dedicated Instance và Dedicated Host",
              "columns": ["Tiêu chí", "Dedicated Instance", "Dedicated Host"],
              "rows": [
                ["Bản chất", "Instance trên phần cứng không dùng chung với account khác", "Thuê trọn một máy chủ vật lý"],
                ["Thấy socket/core", "Không", "Có"],
                ["Chọn instance nằm trên máy vật lý nào", "Không", "Có"],
                ["License theo socket/core (BYOL)", "Không hợp", "Hợp"],
                ["Tính tiền", "Theo instance", "Theo host, thường đắt nhất"]
              ]
            }
          ]
        },
        {
          "label": "Tenancy của VPC và của launch template",
          "text": "Tenancy được khai báo ở hai nơi: thuộc tính <b>instance tenancy</b> của VPC (default hoặc dedicated) và tenancy ghi trong launch template (khuôn mẫu để tạo instance).",
          "list": [
            "<b>Chỉ cần VPC hoặc launch template là dedicated thì instance là dedicated.</b>",
            "VPC = dedicated thì mọi instance trong VPC đều dedicated, bất kể launch template ghi gì.",
            "VPC = default thì instance theo tenancy ghi trong launch template.",
            "Tenancy của VPC chỉ đổi được từ dedicated sang default."
          ]
        }
      ]
    },
    {
      "title": "Spot Instance",
      "items": [
        {
          "label": "Spot Instance",
          "text": "Instance chạy trên <b>capacity EC2 đang dư</b> của AWS với giá giảm tới 90% so với On-Demand. Đổi lại, AWS có thể <b>thu hồi</b> (interrupt) instance bất cứ lúc nào khi cần lại capacity, chỉ báo trước 2 phút.",
          "list": [
            "Thiết kế cho việc chịu được gián đoạn và chạy lại được: batch, CI, xử lý ảnh, big data.",
            "Worker đọc SQS hợp với Spot: instance bị thu hồi thì message vẫn nằm trong queue và được xử lý lại.",
            "Không hợp với database hay việc quan trọng không được ngắt giữa chừng."
          ],
          "children": [
            {
              "label": "Spot capacity pool",
              "text": "Tập các Spot Instance <b>cùng instance type và cùng AZ</b>. Mỗi tổ hợp instance type + AZ là một pool riêng, có lượng capacity dư và giá riêng, nên bị thu hồi độc lập với nhau. Dàn trải trên nhiều instance type và nhiều AZ tức là dùng nhiều pool, giảm khả năng mất tất cả instance cùng lúc."
            },
            {
              "label": "Interruption notice",
              "text": "Thông báo AWS gửi <b>trước 2 phút</b> khi sắp thu hồi một Spot Instance. Đọc được từ bên trong máy qua instance metadata (/latest/meta-data/spot/instance-action) hoặc nhận qua EventBridge (dịch vụ định tuyến sự kiện). Ứng dụng dùng 2 phút này để checkpoint (lưu lại tiến độ) rồi tắt gọn gàng."
            },
            {
              "label": "Spot blocks",
              "text": "Loại Spot chạy <b>cố định 1–6 giờ không bị thu hồi</b>. <b>Đã ngừng bán</b> cho khách mới."
            }
          ]
        },
        {
          "label": "Spot request",
          "text": "Yêu cầu bạn gửi cho AWS để xin Spot Instance. AWS launch instance khi có capacity phù hợp; request có hai loại, khác nhau ở việc có xin lại instance sau khi instance kết thúc hay không.",
          "children": [
            {
              "label": "One-time request",
              "text": "Request <b>chỉ dùng một lần</b>: instance kết thúc (bị thu hồi hoặc bị terminate) thì request đóng luôn."
            },
            {
              "label": "Persistent request",
              "text": "Request <b>được giữ lại</b> sau khi instance kết thúc để xin instance mới.",
              "list": [
                "Instance bị <b>interrupt</b>: request mở lại và tự launch instance mới khi có capacity.",
                "Bạn <b>tự stop</b> instance: request chỉ mở lại khi bạn start instance trở lại.",
                "<b>Cancel</b> request <b>không terminate</b> instance đang chạy; phải tự terminate.",
                "Thứ tự dừng hẳn: <b>cancel request trước</b>, rồi mới terminate instance. Làm ngược lại thì request launch instance mới."
              ]
            },
            {
              "type": "table",
              "label": "Hành vi của Spot request",
              "columns": ["Tình huống", "Kết quả"],
              "rows": [
                ["One-time request", "Instance kết thúc (bị thu hồi hoặc terminate) thì request đóng luôn."],
                ["Persistent request, instance bị <b>interrupt</b>", "Request <b>mở lại</b> và tự launch instance mới khi có capacity."],
                ["Persistent request, bạn <b>tự stop</b> instance", "Request chỉ mở lại khi bạn start instance trở lại."],
                ["<b>Cancel</b> request đang active", "<b>Không terminate</b> instance đang chạy; phải tự terminate."],
                ["Dừng hẳn persistent request", "<b>Cancel request trước</b>, rồi mới terminate instance. Làm ngược lại thì request launch instance mới."],
                ["Spot Fleet loại maintain (mặc định)", "Tự launch instance thay thế để giữ target capacity. Loại request (one-time) thì không thay."]
              ]
            }
          ]
        },
        {
          "label": "Spot Fleet và EC2 Fleet",
          "text": "Một <b>request duy nhất xin nhiều instance</b> thuộc nhiều instance type, kích cỡ và AZ khác nhau, để đạt một mức capacity mong muốn. Fleet chỉ là cách yêu cầu và quản lý nhiều instance; đặc điểm bị thu hồi, báo trước 2 phút, giảm tới 90% là của từng Spot Instance.",
          "list": [
            "Cả <b>Spot Fleet và EC2 Fleet</b> đều gồm được Spot và (tùy chọn) <b>On-Demand</b> để đạt target capacity.",
            "Fleet <b>tự launch instance thay thế khi Spot bị thu hồi</b> để giữ đủ capacity."
          ],
          "children": [
            {
              "label": "Target capacity",
              "text": "Mức capacity mà fleet phải đạt, tính bằng <b>số instance</b> hoặc bằng <b>vCPU/weight</b> (trọng số gán cho từng instance type)."
            },
            {
              "label": "Allocation strategy",
              "text": "Cách fleet <b>chọn Spot capacity pool</b> để launch instance.",
              "list": [
                "<b>lowestPrice</b>: chọn pool có giá thấp nhất.",
                "<b>diversified</b>: trải đều instance trên các pool.",
                "<b>capacity-optimized</b>: chọn pool còn nhiều capacity nhất.",
                "<b>price-capacity-optimized</b> (AWS khuyến nghị): chọn pool còn nhiều capacity, ít bị thu hồi, mà giá vẫn thấp."
              ]
            },
            {
              "label": "Loại fleet: maintain và request",
              "text": "Spot Fleet loại <b>maintain</b> (mặc định) tự launch instance thay thế để giữ target capacity. Loại <b>request</b> (one-time) chỉ xin instance một lần, không thay instance bị thu hồi."
            }
          ]
        }
      ]
    },
    {
      "title": "AMI và khởi tạo instance",
      "items": [
        {
          "label": "AMI",
          "text": "<b>Amazon Machine Image</b>: ảnh mẫu dùng để tạo instance, gồm hệ điều hành, phần mềm, cấu hình, và EBS snapshot (bản chụp ổ đĩa tại một thời điểm) bên dưới.",
          "list": [
            "AMI là <b>tài nguyên theo Region</b>: chỉ launch được instance trong Region chứa AMI đó."
          ],
          "children": [
            {
              "label": "Copy AMI",
              "text": "Thao tác <b>sao chép AMI sang Region khác</b> (hoặc trong cùng Region). Muốn launch ở Region khác phải copy AMI sang Region đó; bản copy có <b>AMI ID mới</b>."
            },
            {
              "label": "Launch permission",
              "text": "Thuộc tính của AMI quy định <b>account nào được dùng AMI</b> để launch instance. Chỉ dùng để chia sẻ AMI cho account khác, không chuyển được AMI sang Region khác."
            },
            {
              "label": "Golden AMI",
              "text": "AMI đã <b>cài sẵn ứng dụng và cấu hình</b>, nên instance launch lên là chạy được ngay, không mất thời gian cài đặt ở mỗi lần launch. Khi đã có Golden AMI, User Data chỉ còn làm <b>phần động</b>: cấu hình theo môi trường, file sinh ra lúc chạy."
            },
            {
              "label": "Mã hóa AMI và snapshot",
              "text": "AMI được mã hóa khi EBS snapshot bên dưới nó được mã hóa bằng một KMS key (khóa mã hóa do dịch vụ KMS quản lý).",
              "list": [
                "Mã hóa khi copy AMI/snapshot là <b>một chiều</b>: từ không mã hóa sang mã hóa thì <b>được</b>; từ mã hóa sang không mã hóa thì <b>KHÔNG được</b>.",
                "Copy AMI mã hóa sang Region khác thì phải dùng KMS key ở Region đích.",
                "Chia sẻ AMI mã hóa cho account khác: phải share cả EBS snapshot và <b>customer managed KMS key</b> (key do bạn tự tạo và quản lý). AWS managed key (aws/ebs) không share được."
              ]
            }
          ]
        },
        {
          "label": "User Data",
          "text": "Đoạn <b>script tự chạy với quyền root ở lần khởi động đầu tiên</b> của instance, dùng để cài phần mềm và cấu hình ban đầu.",
          "list": [
            "Mặc định chỉ chạy ở lần boot đầu tiên; muốn chạy ở mỗi lần boot phải cấu hình cloud-init (công cụ chạy User Data trên Linux) riêng.",
            "User Data <b>không sửa được khi instance đang chạy</b> (chỉ xem được); phải stop instance mới sửa.",
            "User Data cài phần mềm ở mỗi lần launch, nên cài mất bao lâu thì launch chậm bấy lâu; để file cài trên S3 cũng không rút ngắn được. Golden AMI thì không mất thời gian này."
          ]
        },
        {
          "label": "Instance Metadata",
          "text": "Thông tin <b>về chính instance</b> (instance ID, IP, credential tạm thời của IAM Role...), lấy được từ bên trong máy qua địa chỉ <b>169.254.169.254</b>.",
          "list": [
            "169.254.169.254 là địa chỉ link-local (chỉ có nghĩa bên trong chính instance), không phải 127.0.0.1.",
            "<b>/latest/meta-data/</b> trả về thông tin instance; <b>/latest/user-data/</b> chỉ trả về User Data script."
          ],
          "children": [
            {
              "label": "IMDSv2",
              "text": "Phiên bản 2 của Instance Metadata Service (dịch vụ trả về metadata): phải gửi request <b>PUT để lấy session token</b> trước, rồi mới query kèm token đó. Nên bắt buộc dùng IMDSv2 để giảm rủi ro lộ credential qua lỗi SSRF (lỗi cho phép kẻ tấn công khiến server gửi request thay mình)."
            }
          ]
        },
        {
          "label": "IAM Role cho EC2",
          "text": "Một <b>IAM Role gán cho instance</b> để ứng dụng chạy trên đó nhận credential tạm thời, tự đổi định kỳ, và dùng credential này gọi các dịch vụ AWS. Nhờ vậy không phải lưu access key trên máy.",
          "children": [
            {
              "label": "Instance profile",
              "text": "<b>Vỏ bọc chứa đúng 1 role</b> để gắn role vào EC2, nên mỗi instance chỉ có 1 role. Chi tiết ở <a href=\"#iam\">IAM</a>."
            }
          ]
        }
      ]
    },
    {
      "title": "Lưu trữ và trạng thái instance",
      "items": [
        {
          "label": "Instance Store",
          "text": "Ổ đĩa <b>gắn vật lý vào chính máy chủ</b> đang chạy instance. Vì không đi qua mạng nên có IOPS (số thao tác đọc/ghi mỗi giây) rất cao và độ trễ thấp nhất trên EC2; <a href=\"#ebs\">EBS</a> là ổ đĩa qua mạng nên chậm hơn.",
          "list": [
            "Dữ liệu chỉ là tạm: <b>mất</b> khi stop, hibernate, terminate hoặc hỏng ổ; reboot thì còn. Dữ liệu cần giữ lâu dài phải nằm trên EBS.",
            "Thường dùng cho cache, buffer, dữ liệu tạm.",
            "Chỉ khai báo được <b>lúc launch</b> (không thêm sau, kể cả khi restart); <b>không detach để gắn sang instance khác</b> được.",
            "Tạo <b>AMI</b> từ instance thì dữ liệu trên instance store <b>không được giữ</b>."
          ]
        },
        {
          "label": "Trạng thái instance",
          "text": "Các thao tác thay đổi trạng thái chạy của instance. Chúng khác nhau ở việc dữ liệu trong RAM, trên ổ đĩa và địa chỉ IP có được giữ lại hay không.",
          "children": [
            {
              "label": "Stop và start",
              "text": "<b>Stop</b> tắt instance nhưng giữ lại instance và ổ EBS; <b>start</b> bật lại, thường trên một máy chủ vật lý (host) khác. Nội dung RAM và dữ liệu instance store mất, IP public thường đổi. Khi đang stop không tính tiền instance, vẫn tính tiền EBS."
            },
            {
              "label": "Reboot",
              "text": "Khởi động lại hệ điều hành <b>trên cùng host</b>. Dữ liệu trên EBS, trên instance store và các địa chỉ IP đều giữ nguyên."
            },
            {
              "label": "Terminate",
              "text": "<b>Xóa hẳn</b> instance, không khôi phục được. Dữ liệu instance store mất; ổ EBS root mặc định bị xóa theo."
            },
            {
              "label": "Hibernate",
              "text": "Kiểu stop có <b>lưu nội dung RAM xuống ổ EBS root</b>; lần start sau instance tiếp tục từ đúng trạng thái cũ thay vì khởi động lại từ đầu. Khác với stop thường: stop làm mất nội dung RAM.",
              "list": [
                "Thiết kế cho ứng dụng khởi động lâu.",
                "Điều kiện: root volume phải là <b>EBS và được mã hóa</b> (không dùng được Instance Store), đủ dung lượng chứa toàn bộ RAM; RAM <b>dưới 150 GB</b>; hibernate tối đa <b>60 ngày</b>.",
                "Hibernate cần EBS root, nên dữ liệu trên instance store không được giữ khi hibernate.",
                "Dùng được với On-Demand, Reserved và Spot, nhưng không bắt buộc phải là Spot."
              ]
            },
            {
              "type": "table",
              "label": "So sánh stop, hibernate, reboot và terminate",
              "columns": ["Tiêu chí", "Stop", "Hibernate", "Reboot", "Terminate"],
              "rows": [
                ["Nội dung RAM", "Mất", "<b>Giữ</b> (lưu xuống EBS root)", "Mất", "Mất"],
                ["Dữ liệu trên EBS", "Giữ", "Giữ", "Giữ", "EBS root mặc định bị xóa"],
                ["Dữ liệu trên instance store", "Mất", "Mất", "<b>Giữ</b>", "Mất"]
              ]
            }
          ]
        }
      ]
    },
    {
      "title": "Mạng và vị trí đặt instance",
      "items": [
        {
          "label": "ENI",
          "text": "<b>Elastic Network Interface</b>: card mạng ảo của instance trong VPC, mang địa chỉ IP và Security Group. ENI gắn, tháo và chuyển được giữa các instance."
        },
        {
          "label": "Enhanced networking",
          "text": "Tính năng cho instance <b>truy cập gần như trực tiếp vào card mạng vật lý</b> (kỹ thuật SR-IOV) thay vì qua lớp ảo hóa, nhờ đó băng thông và PPS (số gói tin mỗi giây) cao hơn, độ trễ thấp hơn.",
          "children": [
            {
              "label": "ENA (Elastic Network Adapter)",
              "text": "Loại card mạng cung cấp <b>enhanced networking</b> trên EC2: băng thông và PPS cao, độ trễ thấp hơn card mạng ảo thường."
            },
            {
              "label": "EFA (Elastic Fabric Adapter)",
              "text": "ENA có thêm khả năng <b>OS-bypass</b>: ứng dụng dùng thư viện MPI/NCCL giao tiếp thẳng với phần cứng mạng, bỏ qua kernel của hệ điều hành.",
              "list": [
                "Thiết kế cho <b>HPC (tính toán hiệu năng cao) và ML phân tán</b>, nơi các node phải trao đổi với nhau với độ trễ cực thấp.",
                "Chỉ có trên một số instance type; dùng kèm Cluster Placement Group."
              ]
            },
            {
              "type": "table",
              "label": "So sánh ENI, ENA và EFA",
              "columns": ["Thành phần", "Bản chất", "Thiết kế cho"],
              "rows": [
                ["ENI", "Card mạng ảo cơ bản, gắn/tháo/chuyển được giữa các instance", "Kết nối mạng thông thường"],
                ["ENA", "Enhanced networking (SR-IOV)", "Băng thông và PPS cao, độ trễ thấp"],
                ["EFA", "ENA + OS-bypass", "HPC và ML phân tán, độ trễ cực thấp giữa các node"]
              ]
            }
          ]
        },
        {
          "label": "Elastic IP",
          "text": "Địa chỉ <b>IPv4 public tĩnh</b> do bạn giữ trong account, không đổi khi stop/start instance. Elastic IP chỉ là địa chỉ, không làm tăng hiệu năng mạng.",
          "list": [
            "Mỗi lúc một Elastic IP chỉ gắn với <b>1 instance (1 ENI)</b>.",
            "Elastic IP không tự đi theo instance mới (ví dụ instance do Auto Scaling Group thay thế): phải gắn lại bằng API <b>AssociateAddress</b> (thường gọi trong User Data), và instance cần IAM Role có quyền gọi API này."
          ]
        },
        {
          "label": "Placement Group",
          "text": "Nhóm instance kèm một <b>quy tắc đặt chỗ trên phần cứng</b>: quyết định các instance trong nhóm được đặt gần nhau hay xa nhau.",
          "children": [
            {
              "label": "Cluster Placement Group",
              "text": "Đặt các instance <b>sát nhau trong cùng 1 AZ</b> để có độ trễ mạng thấp và băng thông cao giữa chúng. Nhanh nhất, nhưng một sự cố phần cứng có thể ảnh hưởng nhiều instance cùng lúc. Thiết kế cho HPC."
            },
            {
              "label": "Spread Placement Group",
              "text": "Đặt <b>mỗi instance trên một phần cứng riêng</b>, trải được nhiều AZ, để các instance không hỏng cùng lúc. Tối đa <b>7 instance đang chạy mỗi AZ</b> cho mỗi group. Thiết kế cho một số ít instance quan trọng."
            },
            {
              "label": "Partition Placement Group",
              "text": "Chia instance thành các <b>partition</b> (nhóm), mỗi partition dùng rack riêng; tối đa <b>7 partition mỗi AZ</b>. Cách ly theo nhóm chứ không theo từng instance, nên chạy được hàng trăm instance. Thiết kế cho hệ phân tán lớn: Hadoop, Cassandra, Kafka."
            },
            {
              "type": "table",
              "label": "So sánh các kiểu Placement Group",
              "columns": ["Kiểu", "Cách đặt", "Thiết kế cho", "Lưu ý"],
              "rows": [
                ["Cluster", "Đặt sát nhau trong cùng 1 AZ.", "HPC, các node cần độ trễ thấp và băng thông cao.", "Nhanh nhất, nhưng sự cố phần cứng có thể ảnh hưởng nhiều instance cùng lúc."],
                ["Spread", "Mỗi instance trên phần cứng riêng, trải được nhiều AZ.", "Ít instance quan trọng, cần tránh hỏng cùng lúc.", "Tối đa 7 instance đang chạy mỗi AZ mỗi group."],
                ["Partition", "Chia thành các nhóm, mỗi nhóm dùng rack riêng; tối đa 7 partition mỗi AZ.", "Hệ phân tán lớn: Hadoop, Cassandra, Kafka.", "Cách ly theo nhóm chứ không theo từng instance, nên chạy được hàng trăm instance."]
              ]
            }
          ]
        }
      ]
    },
    {
      "title": "Truy cập vào instance",
      "items": [
        {
          "label": "Bastion host",
          "text": "Một <b>EC2 ở public subnet</b> làm điểm trung chuyển: quản trị viên SSH/RDP vào bastion trước, rồi từ đó vào các instance ở private subnet. Còn gọi là jump box."
        },
        {
          "label": "EC2 Instance Connect",
          "text": "Cách SSH từ Console/CLI bằng <b>public key tạm thời</b>: key được đẩy vào instance lúc kết nối và hết hạn sau 60 giây, nên không phải phân phối key pair dài hạn. Quyền điều khiển bằng IAM, CloudTrail ghi lại. Instance có public IP thì kết nối qua public IP (Security Group mở port 22 từ dải IP của dịch vụ).",
          "children": [
            {
              "label": "EC2 Instance Connect Endpoint",
              "text": "Endpoint đặt trong VPC để dùng Instance Connect với instance <b>private, không có public IP</b>."
            }
          ]
        },
        {
          "label": "SSM Session Manager",
          "text": "Mở shell vào instance <b>không cần SSH</b>: không mở port 22, không cần public IP hay key pair. Chi tiết ở trang <a href=\"#cloudtrail-config\">Systems Manager</a>."
        }
      ]
    },
    {
      "title": "Status check và tự phục hồi",
      "items": [
        {
          "label": "Status check",
          "text": "Các <b>kiểm tra tự động</b> mà EC2 chạy định kỳ trên mỗi instance để phát hiện sự cố. Kết quả là các metric trong CloudWatch (dịch vụ giám sát), ví dụ StatusCheckFailed_System và StatusCheckFailed_Instance.",
          "children": [
            {
              "label": "System status check",
              "text": "Kiểm tra <b>hạ tầng AWS bên dưới instance</b>: phần cứng, mạng, nguồn điện của host. Lỗi nghĩa là sự cố nằm ở phía AWS; xử lý bằng recover hoặc stop/start để instance chuyển sang host khác."
            },
            {
              "label": "Instance status check",
              "text": "Kiểm tra <b>bên trong instance</b>: hệ điều hành và cấu hình. Lỗi nghĩa là sự cố nằm ở phía bạn; xử lý bằng reboot hoặc tự sửa cấu hình."
            },
            {
              "type": "table",
              "label": "So sánh system status check và instance status check",
              "columns": ["Loại", "Lỗi nghĩa là", "Xử lý"],
              "rows": [
                ["<b>System status check</b>", "Sự cố hạ tầng AWS (phần cứng, mạng, nguồn).", "Recover hoặc stop/start để chuyển sang host khác."],
                ["<b>Instance status check</b>", "Lỗi bên trong OS hoặc cấu hình.", "Reboot hoặc tự sửa."]
              ]
            }
          ]
        },
        {
          "label": "EC2 recover",
          "text": "Thao tác <b>chuyển instance sang phần cứng khác</b> khi host bên dưới gặp sự cố, mà instance vẫn giữ nguyên danh tính của nó.",
          "list": [
            "Kích hoạt bằng CloudWatch alarm khi system status check lỗi, hoặc bằng simplified automatic recovery (tự phục hồi, bật sẵn trên nhiều instance type).",
            "<b>Giữ nguyên</b> instance ID, private IP, Elastic IP, public IPv4, metadata và placement group. <b>Mất</b> dữ liệu trong RAM (vì có reboot).",
            "Chỉ dùng cho instance dùng EBS, không hỗ trợ instance store. Không recover được instance đã terminate."
          ]
        },
        {
          "label": "EC2 action của CloudWatch alarm",
          "text": "Hành động trên instance mà một CloudWatch alarm tự thực hiện khi metric vượt ngưỡng: <b>recover, reboot, stop hoặc terminate</b>. Ví dụ alarm trên StatusCheckFailed_System gắn recover action, alarm trên StatusCheckFailed_Instance gắn reboot action."
        }
      ]
    }
  ],
  "tips": [
    {
      "q": "Đề chỉ mô tả workload (memory-intensive, compute-intensive...) và hỏi chọn họ instance",
      "a": "nghẽn ở RAM → <b>R/X</b>; nghẽn ở CPU → <b>C</b>; cân bằng → <b>M</b>; tải thấp, thỉnh thoảng tăng vọt → <b>T</b>. CPU cao liên tục thì loại T (cạn CPU credit), chọn M hoặc C."
    },
    {
      "text": "Chọn hình thức mua: hỏi hai câu, có cam kết dài hạn được không, và có chịu được gián đoạn không?"
    },
    {
      "q": "Chạy liên tục, ổn định từ 1 năm trở lên",
      "a": "<b>Reserved Instances / Savings Plans</b>."
    },
    {
      "q": "Cam kết dài hạn nhưng cần áp dụng cả Fargate, Lambda hoặc nhiều region",
      "a": "<b>Compute Savings Plans</b>."
    },
    {
      "q": "Workload chịu được gián đoạn, dừng rồi chạy tiếp được (batch, xử lý ảnh, CI)",
      "a": "<b>Spot</b>."
    },
    {"q": "Ngắn hạn, khó đoán, không được gián đoạn", "a": "<b>On-Demand</b>."},
    {
      "q": "Phải chắc có capacity ở một AZ, không cam kết dài hạn",
      "a": "<b>On-Demand Capacity Reservation</b>."
    },
    {"q": "License theo socket/core vật lý (BYOL)", "a": "<b>Dedicated Host</b>."},
    {
      "q": "Chỉ cần phần cứng không dùng chung (single-tenant), rẻ nhất",
      "a": "<b>Dedicated Instance</b>."
    },
    {"q": "Đáp án có <b>Spot blocks</b> hoặc <b>Scheduled Reserved Instances</b>", "a": "loại."},
    {"q": "VPC <b>hoặc</b> launch template là dedicated", "a": "instance là <b>dedicated</b>."},
    {
      "q": "Chạy định kỳ, chia nhỏ trên nhiều server khác cỡ, chịu lỗi, rẻ nhất",
      "a": "<b>Spot Fleet</b>."
    },
    {
      "q": "Giảm ảnh hưởng khi Spot bị thu hồi",
      "a": "<b>interruption notice 2 phút</b> (checkpoint) + nhiều instance type/AZ + <b>price-capacity-optimized</b>."
    },
    {
      "q": "Spot request: persistent",
      "a": "mở lại khi bị interrupt; cancel request → <b>không</b> terminate instance."
    },
    {
      "q": "Dừng hẳn một persistent Spot request",
      "a": "<b>cancel request trước</b>, rồi mới terminate instance. Làm ngược lại thì request launch instance mới."
    },
    {"q": "Launch cùng ứng dụng ở region khác (DR)", "a": "<b>copy AMI</b> sang region đích."},
    {"q": "Cài ứng dụng mất lâu mà cần RTO vài phút", "a": "<b>golden AMI</b>."},
    {"q": "Đáp án \"copy AMI/snapshot mã hóa ra bản không mã hóa\"", "a": "sai."},
    {
      "q": "Ứng dụng trên EC2 truy cập S3/DynamoDB",
      "a": "<b>IAM Role</b>, không dùng access key."
    },
    {
      "q": "Maximum I/O cho dữ liệu tạm (scratch, video đang xử lý)",
      "a": "<b>Instance Store</b>."
    },
    {
      "q": "Đáp án nói instance store giữ dữ liệu khi stop/hibernate, thêm sau khi launch, hoặc detach sang instance khác",
      "a": "sai."
    },
    {"q": "Các node cần độ trễ mạng thấp", "a": "<b>Cluster Placement Group</b>."},
    {
      "q": "HPC / ML phân tán cần độ trễ thấp nhất giữa các node",
      "a": "<b>EFA</b> + Cluster Placement Group."
    },
    {"q": "Ít instance quan trọng, cần cách ly lỗi", "a": "<b>Spread Placement Group</b>."},
    {
      "q": "EC2 hay treo do lỗi OS/ứng dụng, cần tự restart rẻ nhất",
      "a": "CloudWatch alarm <b>StatusCheckFailed_Instance</b> + <b>Reboot action</b>."
    },
    {
      "text": "Recover: giữ instance ID, IP, Elastic IP; <b>mất RAM</b>; không áp dụng cho instance store."
    },
    {"q": "SSH vào EC2 private mà không mở port 22", "a": "<b>SSM Session Manager</b>. Bastion HA → xem mục ELB."},
    {
      "q": "SSH tạm thời, không phát key pair dài hạn, audit được, từ Console, instance có public IP",
      "a": "<b>EC2 Instance Connect</b>. Loại “bắt buộc Instance Connect Endpoint”."
    }
  ],
  "compare": [
    {
      "name": "EC2 Instance Connect vs Session Manager",
      "diff": "Instance Connect: SSH thật (port 22) bằng key tạm thời, cần public IP hoặc Instance Connect Endpoint. Session Manager: không cần port 22 hay public IP, cần SSM Agent + IAM role, log session vào S3/CloudWatch."
    },
    {
      "name": "Lambda",
      "diff": "Serverless, chạy tối đa 15 phút, trả tiền theo lần chạy. EC2 phù hợp workload chạy dài hoặc cần kiểm soát hệ điều hành."
    },
    {
      "name": "Fargate",
      "diff": "Chạy container không cần quản lý server. EC2 thì bạn tự quản lý OS và patch."
    }
  ]
});
