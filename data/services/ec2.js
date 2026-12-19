// EC2 — Amazon Elastic Compute Cloud. Schema: xem data/README.md
SAA.add("service", {
  "id": "ec2",
  "name": "EC2",
  "fullName": "Amazon Elastic Compute Cloud",
  "priority": 3,
  "summary": "Máy chủ ảo (instance) trên AWS. Nền tảng của rất nhiều câu hỏi về chi phí, hiệu năng và tính sẵn sàng.",
  "sections": [
    {
      "title": "Chọn instance: họ instance, hình thức mua, tenancy",
      "items": [
        {
          "type": "table",
          "label": "Họ instance",
          "note": "Chữ cái đầu cho biết họ (m7g → M). Đề thường chỉ mô tả workload \"memory-intensive\", \"compute-intensive\"... và bạn chọn họ tương ứng.",
          "columns": ["Họ", "Đặc điểm", "Dùng khi", "Phân biệt"],
          "rows": [
            ["T (burstable)", "CPU có mức nền thấp; tích CPU credit lúc rảnh, tiêu credit khi tải tăng vọt.", "Web nhỏ, dev/test, tải thấp và thỉnh thoảng tăng vọt.", "CPU cao liên tục sẽ cạn credit: bị hạ về mức nền, hoặc tính thêm phí ở chế độ Unlimited. Khi đó chọn M hoặc C."],
            ["M (general purpose)", "CPU và RAM cân bằng (khoảng 4 GB RAM mỗi vCPU).", "App server, backend, database vừa và nhỏ.", "CPU ổn định, không phụ thuộc credit như T."],
            ["C (compute optimized)", "Nhiều CPU so với RAM (khoảng 2 GB RAM mỗi vCPU).", "Batch, HPC, game server, encode video.", "Nghẽn ở CPU → C. Nghẽn ở RAM → R."],
            ["R, X (memory optimized)", "Nhiều RAM so với CPU (R khoảng 8 GB mỗi vCPU, X cao hơn nữa).", "Database lớn, cache in-memory, phân tích dữ liệu trong RAM; X cho SAP HANA.", "Tối ưu RAM, không phải tốc độ ổ đĩa."],
            ["I, D (storage optimized)", "Ổ đĩa cục bộ (instance store): I dùng SSD NVMe, D dùng HDD dung lượng lớn.", "I: NoSQL, OLTP cần IOPS rất cao. D: HDFS, xử lý file lớn tuần tự.", "Dữ liệu trên ổ cục bộ mất khi stop/terminate, nên cần replication hoặc backup."],
            ["P, G, Trn, Inf (accelerated)", "Có GPU (P, G) hoặc chip ML của AWS (Trn, Inf).", "P, Trn: train ML. G: đồ họa, inference. Inf: inference chi phí thấp.", "Chỉ chọn khi workload thật sự dùng được GPU hoặc chip ML."]
          ]
        },
        {
          "type": "table",
          "label": "Hình thức mua",
          "note": "Hỏi hai câu: có cam kết dài hạn được không, và có chịu được gián đoạn không? Mức giảm giá là tối đa, so với On-Demand. Hai hình thức đã ngừng bán cho khách mới: <b>Scheduled Reserved Instances</b> (RI theo khung giờ định kỳ; nay job theo lịch dùng EventBridge Scheduler + On-Demand/Lambda, cần giữ capacity thì dùng On-Demand Capacity Reservation) và <b>Spot blocks</b> (chạy cố định 1–6 giờ không bị thu hồi).",
          "columns": ["Hình thức", "Cách hoạt động", "Dùng khi", "Phân biệt"],
          "rows": [
            ["On-Demand", "Trả theo thời gian instance chạy (đa số hệ điều hành tính theo giây, tối thiểu 60 giây). Không cam kết, không trả trước, bật/tắt lúc nào cũng được.", "Workload ngắn hạn, khó đoán, không được gián đoạn; ứng dụng mới chưa biết mức dùng.", "Không có giảm giá và không đảm bảo luôn còn capacity để khởi động."],
            ["Standard Reserved Instance", "Cam kết 1 hoặc 3 năm cho một cấu hình instance; giảm tới 72%. Trả trước toàn bộ, một phần hoặc không trả trước.", "Tải ổn định, biết chắc họ instance trong suốt kỳ hạn (ví dụ database).", "Không đổi được họ instance, nhưng bán lại được trên RI Marketplace. Loại Zonal (gắn với 1 AZ) có giữ capacity, loại Regional thì không."],
            ["Convertible Reserved Instance", "Như Standard RI nhưng đổi được họ instance, hệ điều hành, tenancy; giảm tới 66%.", "Tải ổn định nhưng có thể cần đổi loại instance.", "Linh hoạt hơn Standard nhưng giảm ít hơn và không bán lại được."],
            ["Compute Savings Plans", "Cam kết chi một số tiền mỗi giờ (USD/giờ) trong 1 hoặc 3 năm; giảm tới 66%.", "Dùng ổn định nhưng hay đổi họ, region, hoặc chuyển sang container/serverless.", "Áp dụng cho mọi họ và region, cả <b>Fargate và Lambda</b>. Không giữ capacity."],
            ["EC2 Instance Savings Plans", "Cũng cam kết USD/giờ, nhưng gắn với một họ instance trong một region; giảm tới 72%.", "Biết chắc họ và region, muốn giảm nhiều nhất mà vẫn đổi được size, hệ điều hành.", "Chỉ áp dụng cho EC2. Không giữ capacity."],
            ["Spot", "Dùng capacity EC2 đang dư, giảm tới 90%. AWS có thể thu hồi, báo trước 2 phút.", "Việc chịu được gián đoạn, chạy lại được: batch, CI, xử lý ảnh, big data.", "Không dùng cho database hay việc quan trọng không được ngắt. Chi tiết ở mục Spot bên dưới."],
            ["Dedicated Host", "Thuê trọn một máy chủ vật lý, thấy được socket/core và kiểm soát instance nằm trên máy nào.", "License có sẵn (BYOL) tính theo socket/core; yêu cầu tuân thủ.", "Tính tiền theo host. Thường là lựa chọn đắt nhất. Không kết hợp với Spot và không giúp giảm gián đoạn Spot."],
            ["Dedicated Instance", "Instance chạy trên phần cứng không dùng chung với account AWS khác.", "Chỉ cần cách ly phần cứng với khách hàng khác.", "Không thấy socket/core, không chọn được máy vật lý, nên không hợp với license theo socket/core."],
            ["On-Demand Capacity Reservation", "Giữ chỗ capacity trong một AZ cụ thể, không cần cam kết 1 hoặc 3 năm.", "Phải chắc chắn khởi động được instance: sự kiện lớn, dự phòng DR.", "Tự nó không giảm giá; trả giá On-Demand kể cả khi không dùng. Kết hợp được với Savings Plans hoặc Regional RI để giảm giá."]
          ]
        },
        {
          "label": "Tenancy",
          "list": [
            "shared (mặc định) / dedicated (Dedicated Instance) / host (Dedicated Host). VPC có thuộc tính instance tenancy (default hoặc dedicated).",
            "<b>Chỉ cần VPC hoặc Launch Template là dedicated thì instance là dedicated.</b> VPC = dedicated thì mọi instance đều dedicated, bất kể launch template ghi gì. VPC = default thì instance theo tenancy trong launch template.",
            "Tenancy của VPC chỉ đổi được từ dedicated sang default."
          ]
        }
      ]
    },
    {
      "title": "Spot Instance và Spot Fleet",
      "items": [
        {
          "label": "Spot Fleet / EC2 Fleet",
          "list": [
            "Một request gồm nhiều instance type, size và AZ, đặt <b>target capacity</b> (số instance hoặc vCPU/weight).",
            "Fleet tự chọn Spot pool theo allocation strategy (lowestPrice, diversified, capacity-optimized, price-capacity-optimized) và <b>tự launch instance thay thế khi Spot bị thu hồi</b> để giữ đủ capacity.",
            "Cả <b>Spot Fleet và EC2 Fleet</b> đều gồm được Spot và (tùy chọn) <b>On-Demand</b> để đạt target capacity.",
            "Fleet chỉ là cách yêu cầu và quản lý nhiều instance; đặc điểm \"bị thu hồi, báo trước 2 phút, giảm tới 90%\" là của từng Spot Instance."
          ]
        },
        {
          "label": "Giảm ảnh hưởng khi Spot bị thu hồi",
          "list": [
            "Đọc <b>interruption notice</b> báo trước 2 phút qua instance metadata (/latest/meta-data/spot/instance-action) hoặc EventBridge, để checkpoint tiến độ rồi tắt gọn gàng.",
            "Dàn trải nhiều instance type và nhiều AZ, vì mỗi tổ hợp instance type + AZ là một <b>Spot capacity pool</b> riêng.",
            "Dùng allocation strategy <b>price-capacity-optimized</b> (AWS khuyến nghị): chọn pool còn nhiều capacity, ít bị thu hồi, giá thấp."
          ]
        },
        {
          "type": "table",
          "label": "Spot request",
          "note": "Đề hay hỏi: request còn mở hay không, và cancel request thì instance có bị terminate không.",
          "columns": ["Tình huống", "Kết quả"],
          "rows": [
            ["One-time request", "Instance kết thúc (bị thu hồi hoặc terminate) thì request đóng luôn."],
            ["Persistent request, instance bị <b>interrupt</b>", "Request <b>mở lại</b> và tự launch instance mới khi có capacity."],
            ["Persistent request, bạn <b>tự stop</b> instance", "Request chỉ mở lại khi bạn start instance trở lại."],
            ["<b>Cancel</b> request đang active", "<b>Không terminate</b> instance đang chạy; phải tự terminate."],
            ["Muốn dừng hẳn persistent request", "<b>Cancel request trước</b>, rồi mới terminate instance. Làm ngược lại thì request launch instance mới."],
            ["Spot Fleet loại maintain (mặc định)", "Tự launch instance thay thế để giữ target capacity. Loại request (one-time) thì không thay."]
          ]
        }
      ]
    },
    {
      "title": "Khởi tạo instance: AMI, User Data, Metadata, IAM Role",
      "items": [
        {
          "label": "AMI",
          "list": [
            "Ảnh mẫu để tạo instance (OS, phần mềm, cấu hình, EBS snapshot bên dưới).",
            "AMI là <b>tài nguyên theo region</b>: muốn launch ở region khác phải <b>copy AMI</b> sang region đó, bản copy có AMI ID mới. Launch permission chỉ dùng để chia sẻ AMI cho account khác, không chuyển được sang region khác.",
            "<b>Golden AMI</b> = AMI đã cài sẵn ứng dụng và cấu hình: instance launch lên là chạy được ngay. Ngược lại, User Data cài phần mềm ở mỗi lần launch nên cài mất bao lâu thì launch vẫn chậm bấy lâu (để file cài trên S3 cũng không rút ngắn được)."
          ]
        },
        {
          "label": "Mã hóa AMI/snapshot",
          "list": [
            "Mã hóa khi copy AMI/snapshot là một chiều: từ không mã hóa sang mã hóa thì <b>được</b>; từ mã hóa sang không mã hóa thì <b>KHÔNG được</b>.",
            "Copy AMI mã hóa sang region khác thì phải dùng KMS key ở region đích.",
            "Chia sẻ AMI mã hóa cho account khác: phải share cả EBS snapshot và <b>customer managed KMS key</b>. AWS managed key (aws/ebs) không share được."
          ]
        },
        {
          "label": "User Data",
          "list": [
            "Script tự chạy với quyền root ở lần khởi động đầu tiên, dùng để cài phần mềm và cấu hình ban đầu.",
            "Mặc định chỉ chạy ở lần boot đầu tiên; muốn chạy ở mỗi lần boot phải cấu hình cloud-init riêng.",
            "<b>User Data</b> không sửa được khi instance đang chạy (chỉ xem được), phải stop instance mới sửa."
          ]
        },
        {
          "label": "Instance Metadata",
          "list": [
            "Thông tin về chính instance (ID, IP, credential tạm thời của IAM Role), lấy từ bên trong máy tại 169.254.169.254 (địa chỉ link-local, không phải 127.0.0.1).",
            "<b>/latest/meta-data/</b> trả về thông tin instance; <b>/latest/user-data/</b> chỉ trả về User Data script.",
            "Nên bắt buộc <b>IMDSv2</b> (gửi PUT lấy session token trước, rồi mới query) để giảm rủi ro lộ credential qua lỗi SSRF."
          ]
        },
        {
          "label": "IAM Role",
          "text": "gán cho EC2 qua instance profile để ứng dụng nhận credential tạm thời, tự đổi định kỳ. Không lưu access key trên máy. <b>Instance profile chứa đúng 1 role</b>, nên mỗi instance chỉ có 1 role. Tạo role cho EC2 trên Console thì instance profile cùng tên được tạo tự động."
        }
      ]
    },
    {
      "title": "Lưu trữ và trạng thái: Instance Store, Hibernate",
      "items": [
        {
          "label": "Instance Store",
          "list": [
            "Ổ đĩa gắn vật lý vào máy chủ, IOPS rất cao và độ trễ thấp nhất trên EC2 (EBS là ổ qua mạng nên chậm hơn). Dùng cho cache, buffer, dữ liệu tạm.",
            "<b>Mất dữ liệu</b> khi stop, hibernate, terminate hoặc hỏng ổ; reboot thì còn. Cần giữ dữ liệu lâu dài thì dùng EBS.",
            "Chỉ khai báo được <b>lúc launch</b> (không thêm sau, kể cả khi restart); <b>không detach để gắn sang instance khác</b> được.",
            "Tạo <b>AMI</b> từ instance thì dữ liệu trên instance store <b>không được giữ</b>. Hibernate cần EBS root nên dữ liệu instance store cũng không được giữ khi hibernate."
          ]
        },
        {
          "label": "EC2 Hibernate",
          "list": [
            "Lưu nội dung RAM xuống EBS root, lần sau khởi động tiếp tục từ trạng thái cũ. Dùng cho ứng dụng khởi động lâu. Khác với stop: stop làm mất nội dung RAM.",
            "Điều kiện: root phải là <b>EBS và được mã hóa</b> (không dùng được Instance Store), đủ dung lượng chứa toàn bộ RAM; RAM <b>dưới 150 GB</b>; hibernate tối đa <b>60 ngày</b>.",
            "Dùng được với On-Demand, Reserved và Spot, nhưng không bắt buộc phải là Spot."
          ]
        }
      ]
    },
    {
      "title": "Mạng và vị trí đặt instance",
      "items": [
        {
          "label": "Thành phần mạng của EC2",
          "list": [
            "<b>ENI</b> = card mạng ảo trong VPC, gắn/tháo/chuyển được giữa các instance.",
            "<b>ENA</b> (Elastic Network Adapter) = <b>enhanced networking</b> (SR-IOV): băng thông và PPS cao, độ trễ thấp hơn.",
            "<b>EFA</b> (Elastic Fabric Adapter) = ENA + <b>OS-bypass</b> (ứng dụng MPI/NCCL giao tiếp thẳng với phần cứng, bỏ qua kernel), cho <b>HPC và ML phân tán</b> cần các node trao đổi với độ trễ cực thấp; chỉ có trên một số instance type, dùng kèm Cluster Placement Group.",
            "<b>Elastic IP</b> chỉ là IPv4 public tĩnh, không tăng hiệu năng. Mỗi lúc một Elastic IP chỉ gắn với <b>1 instance (1 ENI)</b>.",
            "Elastic IP không tự đi theo instance mới (ví dụ instance do ASG thay thế): phải gắn lại bằng API <b>AssociateAddress</b> (thường gọi trong User Data), và instance cần IAM Role có quyền gọi API này."
          ]
        },
        {
          "type": "table",
          "label": "Placement Groups",
          "note": "Quyết định các instance được đặt gần hay xa nhau trên phần cứng.",
          "columns": ["Kiểu", "Cách đặt", "Dùng khi", "Phân biệt"],
          "rows": [
            ["Cluster", "Đặt sát nhau trong cùng 1 AZ.", "HPC, các node cần độ trễ thấp và băng thông cao.", "Nhanh nhất, nhưng sự cố phần cứng có thể ảnh hưởng nhiều instance cùng lúc."],
            ["Spread", "Mỗi instance trên phần cứng riêng, trải được nhiều AZ.", "Ít instance quan trọng, cần tránh hỏng cùng lúc.", "Tối đa 7 instance đang chạy mỗi AZ mỗi group."],
            ["Partition", "Chia thành các nhóm, mỗi nhóm dùng rack riêng; tối đa 7 partition mỗi AZ.", "Hệ phân tán lớn: Hadoop, Cassandra, Kafka.", "Cách ly theo nhóm chứ không theo từng instance, nên chạy được hàng trăm instance."]
          ]
        }
      ]
    },
    {
      "title": "Status check và tự phục hồi",
      "items": [
        {
          "type": "table",
          "label": "Status check",
          "columns": ["Loại", "Lỗi nghĩa là", "Xử lý"],
          "rows": [
            ["<b>System status check</b>", "Sự cố hạ tầng AWS (phần cứng, mạng, nguồn).", "Recover hoặc stop/start để chuyển sang host khác."],
            ["<b>Instance status check</b>", "Lỗi bên trong OS hoặc cấu hình.", "Reboot hoặc tự sửa."]
          ]
        },
        {
          "label": "EC2 recover",
          "list": [
            "Kích hoạt bằng CloudWatch alarm khi system status check lỗi, hoặc simplified automatic recovery bật sẵn trên nhiều instance type.",
            "Instance được chuyển sang phần cứng khác và <b>giữ nguyên</b> instance ID, private IP, Elastic IP, public IPv4, metadata và placement group. <b>Mất</b> dữ liệu trong RAM (vì có reboot).",
            "Chỉ dùng cho instance dùng EBS, không hỗ trợ instance store. Không recover được instance đã terminate."
          ]
        }
      ]
    }
  ],
  "tips": [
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
    }
  ],
  "compare": [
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
