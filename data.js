// Dữ liệu kiến thức SAA-C03.
// Mỗi mục: id (dùng cho URL #id), name, fullName, category, priority (3 = rất hay ra, 2 = hay ra, 1 = nên biết),
// summary, keyPoints[], examTips[], compare[[tên, khác biệt]].
// keyPoints: mỗi phần tử là chuỗi "<b>Nhãn:</b> nội dung", hoặc bảng { label, note?, columns[], rows[][] }
// khi cần so sánh nhiều lựa chọn (là gì / dùng khi / phân biệt).
// Các trường text cho phép dùng HTML đơn giản như <b>.

const SERVICES = [
  // ───────────── COMPUTE ─────────────
  {
    id: "ec2",
    name: "EC2",
    fullName: "Amazon Elastic Compute Cloud",
    category: "Compute",
    priority: 3,
    summary: "Máy chủ ảo (instance) trên AWS. Nền tảng của rất nhiều câu hỏi về chi phí, hiệu năng và tính sẵn sàng.",
    keyPoints: [
      {
        label: "Họ instance",
        note: "Chữ cái đầu cho biết họ (m7g → M). Đề thường chỉ mô tả workload \"memory-intensive\", \"compute-intensive\"... và bạn chọn họ tương ứng.",
        columns: ["Họ", "Đặc điểm", "Dùng khi", "Phân biệt"],
        rows: [
          ["T (burstable)", "CPU có mức nền thấp; tích CPU credit lúc rảnh, tiêu credit khi tải tăng vọt.", "Web nhỏ, dev/test, tải thấp và thỉnh thoảng tăng vọt.", "CPU cao liên tục sẽ cạn credit: bị hạ về mức nền, hoặc tính thêm phí ở chế độ Unlimited. Khi đó chọn M hoặc C."],
          ["M (general purpose)", "CPU và RAM cân bằng (khoảng 4 GB RAM mỗi vCPU).", "App server, backend, database vừa và nhỏ.", "CPU ổn định, không phụ thuộc credit như T."],
          ["C (compute optimized)", "Nhiều CPU so với RAM (khoảng 2 GB RAM mỗi vCPU).", "Batch, HPC, game server, encode video.", "Nghẽn ở CPU → C. Nghẽn ở RAM → R."],
          ["R, X (memory optimized)", "Nhiều RAM so với CPU (R khoảng 8 GB mỗi vCPU, X cao hơn nữa).", "Database lớn, cache in-memory, phân tích dữ liệu trong RAM; X cho SAP HANA.", "Tối ưu RAM, không phải tốc độ ổ đĩa."],
          ["I, D (storage optimized)", "Ổ đĩa cục bộ (instance store): I dùng SSD NVMe, D dùng HDD dung lượng lớn.", "I: NoSQL, OLTP cần IOPS rất cao. D: HDFS, xử lý file lớn tuần tự.", "Dữ liệu trên ổ cục bộ mất khi stop/terminate, nên cần replication hoặc backup."],
          ["P, G, Trn, Inf (accelerated)", "Có GPU (P, G) hoặc chip ML của AWS (Trn, Inf).", "P, Trn: train ML. G: đồ họa, inference. Inf: inference chi phí thấp.", "Chỉ chọn khi workload thật sự dùng được GPU hoặc chip ML."]
        ]
      },
      {
        label: "Hình thức mua",
        note: "Hỏi hai câu: có cam kết dài hạn được không, và có chịu được gián đoạn không? Mức giảm giá là tối đa, so với On-Demand.",
        columns: ["Hình thức", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["On-Demand", "Trả theo thời gian instance chạy (đa số hệ điều hành tính theo giây, tối thiểu 60 giây). Không cam kết, không trả trước, bật/tắt lúc nào cũng được.", "Workload ngắn hạn, khó đoán, không được gián đoạn; ứng dụng mới chưa biết mức dùng.", "Không có giảm giá và không đảm bảo luôn còn capacity để khởi động."],
          ["Standard Reserved Instance", "Cam kết 1 hoặc 3 năm cho một cấu hình instance; giảm tới 72%. Trả trước toàn bộ, một phần hoặc không trả trước.", "Tải ổn định, biết chắc họ instance trong suốt kỳ hạn (ví dụ database).", "Không đổi được họ instance, nhưng bán lại được trên RI Marketplace. Loại Zonal (gắn với 1 AZ) có giữ capacity, loại Regional thì không."],
          ["Convertible Reserved Instance", "Như Standard RI nhưng đổi được họ instance, hệ điều hành, tenancy; giảm tới 66%.", "Tải ổn định nhưng có thể cần đổi loại instance.", "Linh hoạt hơn Standard nhưng giảm ít hơn và không bán lại được."],
          ["Compute Savings Plans", "Cam kết chi một số tiền mỗi giờ (USD/giờ) trong 1 hoặc 3 năm; giảm tới 66%.", "Dùng ổn định nhưng hay đổi họ, region, hoặc chuyển sang container/serverless.", "Áp dụng cho mọi họ và region, cả <b>Fargate và Lambda</b>. Không giữ capacity."],
          ["EC2 Instance Savings Plans", "Cũng cam kết USD/giờ, nhưng gắn với một họ instance trong một region; giảm tới 72%.", "Biết chắc họ và region, muốn giảm nhiều nhất mà vẫn đổi được size, hệ điều hành.", "Chỉ áp dụng cho EC2. Không giữ capacity."],
          ["Spot", "Dùng capacity EC2 đang dư, giảm tới 90%. AWS có thể thu hồi, báo trước 2 phút.", "Việc chịu được gián đoạn, chạy lại được: batch, CI, xử lý ảnh, big data.", "Không dùng cho database hay việc quan trọng không được ngắt. <b>Spot blocks</b> (chạy cố định 1–6 giờ không bị thu hồi) đã bị AWS ngừng, gặp trong đáp án thì loại."],
          ["Dedicated Host", "Thuê trọn một máy chủ vật lý, thấy được socket/core và kiểm soát instance nằm trên máy nào.", "License có sẵn (BYOL) tính theo socket/core; yêu cầu tuân thủ.", "Tính tiền theo host. Thường là lựa chọn đắt nhất. Không kết hợp với Spot và không giúp giảm gián đoạn Spot."],
          ["Dedicated Instance", "Instance chạy trên phần cứng không dùng chung với account AWS khác.", "Chỉ cần cách ly phần cứng với khách hàng khác.", "Không thấy socket/core, không chọn được máy vật lý, nên không hợp với license theo socket/core."],
          ["On-Demand Capacity Reservation", "Giữ chỗ capacity trong một AZ cụ thể, không cần cam kết 1 hoặc 3 năm.", "Phải chắc chắn khởi động được instance: sự kiện lớn, dự phòng DR.", "Tự nó không giảm giá; trả giá On-Demand kể cả khi không dùng. Kết hợp được với Savings Plans hoặc Regional RI để giảm giá."]
        ]
      },
      {
        label: "Placement Groups",
        note: "Quyết định các instance được đặt gần hay xa nhau trên phần cứng.",
        columns: ["Kiểu", "Cách đặt", "Dùng khi", "Phân biệt"],
        rows: [
          ["Cluster", "Đặt sát nhau trong cùng 1 AZ.", "HPC, các node cần độ trễ thấp và băng thông cao.", "Nhanh nhất, nhưng sự cố phần cứng có thể ảnh hưởng nhiều instance cùng lúc."],
          ["Spread", "Mỗi instance trên phần cứng riêng, trải được nhiều AZ.", "Ít instance quan trọng, cần tránh hỏng cùng lúc.", "Tối đa 7 instance đang chạy mỗi AZ mỗi group."],
          ["Partition", "Chia thành các nhóm, mỗi nhóm dùng rack riêng; tối đa 7 partition mỗi AZ.", "Hệ phân tán lớn: Hadoop, Cassandra, Kafka.", "Cách ly theo nhóm chứ không theo từng instance, nên chạy được hàng trăm instance."]
        ]
      },
      "<b>Giảm ảnh hưởng khi Spot bị thu hồi:</b> (1) đọc <b>interruption notice</b> báo trước 2 phút qua instance metadata (/latest/meta-data/spot/instance-action) hoặc EventBridge, để checkpoint tiến độ rồi tắt gọn gàng; (2) dàn trải nhiều instance type và nhiều AZ, vì mỗi tổ hợp instance type + AZ là một <b>Spot capacity pool</b> riêng; (3) dùng allocation strategy <b>price-capacity-optimized</b> (AWS khuyến nghị): chọn pool còn nhiều capacity, ít bị thu hồi, giá thấp.",
      "<b>AMI:</b> ảnh mẫu để tạo instance (OS, phần mềm, cấu hình, EBS snapshot bên dưới). AMI là <b>tài nguyên theo region</b>: muốn launch ở region khác phải <b>copy AMI</b> sang region đó, bản copy có AMI ID mới. Launch permission chỉ dùng để chia sẻ AMI cho account khác, không chuyển được sang region khác. Copy AMI mã hóa sang region khác thì phải dùng KMS key ở region đích.",
      "<b>Instance Store:</b> ổ đĩa gắn vật lý vào máy chủ, IOPS rất cao. <b>Mất dữ liệu</b> khi stop, hibernate, terminate hoặc hỏng ổ; reboot thì còn. Dùng cho cache, buffer, dữ liệu tạm. Cần giữ dữ liệu lâu dài thì dùng EBS.",
      "<b>User Data:</b> script tự chạy với quyền root ở lần khởi động đầu tiên, dùng để cài phần mềm và cấu hình ban đầu.",
      "<b>Instance Metadata:</b> thông tin về chính instance (ID, IP, credential tạm thời của IAM Role), lấy từ bên trong máy tại 169.254.169.254 (địa chỉ link-local, không phải 127.0.0.1). <b>/latest/meta-data/</b> trả về thông tin instance; <b>/latest/user-data/</b> chỉ trả về User Data script. Nên bắt buộc <b>IMDSv2</b> (gửi PUT lấy session token trước, rồi mới query) để giảm rủi ro lộ credential qua lỗi SSRF.",
      "<b>EC2 Hibernate:</b> lưu nội dung RAM xuống EBS root, lần sau khởi động tiếp tục từ trạng thái cũ. Dùng cho ứng dụng khởi động lâu. Khác với stop: stop làm mất nội dung RAM. Điều kiện: root phải là <b>EBS và được mã hóa</b> (không dùng được Instance Store), đủ dung lượng chứa toàn bộ RAM; RAM <b>dưới 150 GB</b>; hibernate tối đa <b>60 ngày</b>. Dùng được với On-Demand, Reserved và Spot, nhưng không bắt buộc phải là Spot.",
      "<b>IAM Role:</b> gán cho EC2 qua instance profile để ứng dụng nhận credential tạm thời, tự đổi định kỳ. Không lưu access key trên máy."
    ],
    examTips: [
      "Workload chạy liên tục, ổn định từ 1 năm trở lên → Reserved Instances / Savings Plans.",
      "Cam kết dài hạn nhưng muốn áp dụng cho cả Fargate, Lambda hoặc nhiều region → Compute Savings Plans.",
      "Workload chịu được gián đoạn (batch, xử lý ảnh, CI) → Spot Instances.",
      "Giảm ảnh hưởng khi Spot bị thu hồi → xử lý interruption notice 2 phút (checkpoint) + dàn trải nhiều instance type/AZ với price-capacity-optimized. Loại các đáp án Spot blocks, Dedicated Hosts.",
      "Launch cùng ứng dụng ở region khác (DR) → copy AMI sang region đích rồi launch từ AMI mới.",
      "Workload ngắn hạn, khó đoán, không được gián đoạn → On-Demand.",
      "Phải đảm bảo có capacity ở một AZ cụ thể trong thời gian ngắn, không cam kết dài hạn → On-Demand Capacity Reservation.",
      "Phần mềm có license gắn với socket/core vật lý → Dedicated Hosts.",
      "Cần độ trễ mạng thấp giữa các node → Cluster Placement Group.",
      "Cần cách ly lỗi cho ít instance quan trọng → Spread Placement Group.",
      "Ứng dụng trên EC2 cần truy cập S3/DynamoDB → gắn IAM Role, không dùng access key."
    ],
    compare: [
      ["Lambda", "Serverless, chạy tối đa 15 phút, trả tiền theo lần chạy. EC2 phù hợp workload chạy dài hoặc cần kiểm soát hệ điều hành."],
      ["Fargate", "Chạy container không cần quản lý server. EC2 thì bạn tự quản lý OS và patch."]
    ]
  },
  {
    id: "asg",
    name: "Auto Scaling Group",
    fullName: "Amazon EC2 Auto Scaling",
    category: "Compute",
    priority: 3,
    summary: "Tự động tăng giảm số EC2 theo tải và thay thế instance lỗi. Kết hợp với ELB để đạt high availability.",
    keyPoints: [
      {
        label: "Capacity",
        note: "Ba con số quyết định ASG được chạy bao nhiêu instance.",
        columns: ["Thông số", "Ý nghĩa", "Ví dụ (min 2, desired 4, max 10)"],
        rows: [
          ["Min", "Số instance tối thiểu, ASG không giảm xuống dưới mức này.", "Đêm vắng khách vẫn còn ít nhất 2 instance."],
          ["Desired", "Số instance ASG đang cố duy trì. Chính sách scaling hoạt động bằng cách thay đổi con số này.", "1 instance hỏng, còn 3: ASG tự tạo thêm 1 để về lại 4."],
          ["Max", "Số instance tối đa, dùng để chặn chi phí tăng quá mức.", "Tải cao đến đâu cũng không vượt quá 10."]
        ]
      },
      "<b>Launch Template:</b> khuôn mẫu để tạo instance (AMI, instance type, Security Group, IAM Role, User Data), có quản lý phiên bản. Thay cho Launch Configuration đời cũ.",
      {
        label: "Chính sách scaling",
        note: "Hỏi trước: tải có biết trước không? Biết giờ cụ thể thì Scheduled, có chu kỳ lặp lại thì Predictive, còn lại dùng Target Tracking.",
        columns: ["Chính sách", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["Target Tracking", "Đặt mức mục tiêu cho một chỉ số (ví dụ CPU 50%), ASG tự thêm bớt để giữ mức đó.", "Lựa chọn mặc định cho đa số trường hợp.", "Tự tạo và quản lý CloudWatch alarm, ít cấu hình nhất."],
          ["Step Scaling", "Alarm kích hoạt, số instance thêm bớt tùy mức vượt ngưỡng (CPU 60–80% thêm 1, trên 80% thêm 3).", "Cần phản ứng khác nhau theo từng mức tải.", "Vẫn phản ứng với alarm mới khi đang scale, không phải chờ cooldown như Simple."],
          ["Simple Scaling", "Alarm kích hoạt một hành động cố định (ví dụ thêm 1), rồi chờ hết cooldown mới làm tiếp.", "Kiểu cũ, AWS khuyên dùng Target Tracking hoặc Step.", "Chỉ có một mức phản ứng, chậm khi tải tăng nhanh."],
          ["Scheduled", "Đổi min/desired/max theo giờ định sẵn.", "Biết chính xác thời điểm tải tăng (9h sáng, ngày sale).", "Không nhìn tải thực tế, nên thường kết hợp với Target Tracking."],
          ["Predictive", "Dùng ML học từ lịch sử tải, tăng instance trước khi tải đến.", "Tải lặp theo chu kỳ ngày/tuần và ứng dụng khởi động lâu.", "Tự tìm ra chu kỳ, còn Scheduled thì bạn phải tự đặt giờ."]
        ]
      },
      "<b>Health check:</b> mặc định là EC2 status check; nên bật <b>ELB health check</b> để thay instance khi ứng dụng lỗi.",
      "<b>Cooldown:</b> khoảng chờ sau một lần scale (mặc định 300 giây) để instance mới kịp nhận tải, tránh scale liên tục. Áp dụng cho Simple Scaling; Target Tracking và Step dùng <b>instance warmup</b> với mục đích tương tự.",
      "Trải ASG trên <b>nhiều AZ</b> để chịu được sự cố một AZ.",
      "Hỗ trợ kết hợp On-Demand và Spot trong cùng một group (mixed instances policy)."
    ],
    examTips: [
      "Tải tăng theo giờ cố định đã biết trước (ví dụ 9h sáng mỗi ngày) → Scheduled Scaling.",
      "Muốn đơn giản nhất, giữ CPU quanh mức nhất định → Target Tracking.",
      "Instance vẫn chạy nhưng ứng dụng lỗi mà không bị thay → bật ELB health check cho ASG.",
      "Scale theo số message trong SQS → dùng metric backlog per instance với Target Tracking.",
      "Tải lặp lại theo chu kỳ, instance khởi động lâu nên scale không kịp → Predictive Scaling."
    ],
    compare: [
      ["ELB", "ELB phân phối traffic; ASG điều chỉnh số lượng instance. Hai dịch vụ thường đi cùng nhau."]
    ]
  },
  {
    id: "lambda",
    name: "Lambda",
    fullName: "AWS Lambda",
    category: "Compute",
    priority: 3,
    summary: "Chạy code không cần quản lý server, kích hoạt bởi sự kiện, trả tiền theo số request và thời gian chạy.",
    keyPoints: [
      "Thời gian chạy tối đa <b>15 phút</b>. Memory 128 MB – 10 GB (CPU tăng theo memory).",
      "Kích hoạt bởi S3, DynamoDB Streams, SQS, SNS, EventBridge, API Gateway, Kinesis...",
      "<b>Cold start:</b> độ trễ thêm vào khi Lambda phải tạo môi trường chạy mới (tải code, khởi tạo runtime) trước khi xử lý request. Xảy ra khi lâu không có request hoặc khi số request đồng thời tăng.",
      {
        label: "Concurrency",
        note: "Concurrency là số request được xử lý cùng lúc. Vượt giới hạn thì request bị throttle (lỗi 429).",
        columns: ["Loại", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["Mặc định (không đặt gì)", "Mọi function trong account dùng chung một hạn mức mỗi region (mặc định 1.000, xin tăng được).", "Tải bình thường, ít function.", "Một function tăng đột biến có thể chiếm hết phần của function khác."],
          ["Reserved Concurrency", "Cắt riêng một phần hạn mức cho một function. Phần này vừa là mức đảm bảo, vừa là mức trần.", "Function quan trọng phải luôn có chỗ chạy; hoặc giới hạn để không làm quá tải database.", "Miễn phí. <b>Không</b> giúp giảm cold start."],
          ["Provisioned Concurrency", "Khởi tạo sẵn một số môi trường chạy, luôn sẵn sàng nhận request.", "API cần độ trễ thấp và ổn định.", "Có phí kể cả khi không có request. Đây là lựa chọn để <b>tránh cold start</b>."]
        ]
      },
      "Có thể chạy trong VPC để truy cập RDS, ElastiCache... (dùng <b>RDS Proxy</b> để tránh quá nhiều kết nối DB).",
      "Đóng gói bằng file zip hoặc container image (tối đa 10 GB).",
      "<b>Chạy code tại edge:</b> CloudFront Functions cho xử lý rất nhẹ (sửa header, redirect), Lambda@Edge cho xử lý nặng hơn hoặc cần gọi dịch vụ khác. Xem bảng so sánh ở mục CloudFront."
    ],
    examTips: [
      "Xử lý file ngay khi được upload lên S3 (tạo thumbnail...) → S3 Event Notification + Lambda.",
      "Job chạy lâu hơn 15 phút → không dùng Lambda; chọn ECS/Fargate, Batch hoặc EC2.",
      "Nhiều Lambda mở quá nhiều kết nối tới RDS → RDS Proxy.",
      "Yêu cầu \"serverless\" và \"ít vận hành nhất\" → thường là Lambda + API Gateway + DynamoDB.",
      "API dùng Lambda bị chậm ở những request đầu → Provisioned Concurrency.",
      "Giới hạn một Lambda để không chiếm hết concurrency của các function khác → Reserved Concurrency."
    ],
    compare: [
      ["Fargate", "Container serverless, không giới hạn 15 phút, phù hợp service chạy lâu dài."],
      ["Step Functions", "Điều phối nhiều Lambda thành workflow nhiều bước, có retry và nhánh logic."]
    ]
  },
  {
    id: "containers",
    name: "ECS / EKS / Fargate",
    fullName: "Elastic Container Service / Elastic Kubernetes Service / AWS Fargate",
    category: "Compute",
    priority: 2,
    summary: "Các dịch vụ chạy container. ECS là orchestrator riêng của AWS, EKS là Kubernetes managed, Fargate là chế độ chạy không cần server.",
    keyPoints: [
      {
        label: "Chọn orchestrator",
        note: "Orchestrator quyết định container chạy ở đâu, chạy bao nhiêu bản, và thay bản bị lỗi.",
        columns: ["Dịch vụ", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["ECS", "Orchestrator riêng của AWS, tích hợp sâu với ALB, IAM, CloudWatch.", "Muốn đơn giản, ít vận hành, chỉ chạy trên AWS.", "Không phí cho control plane, nhưng cấu hình không mang sang nền tảng khác được."],
          ["EKS", "Kubernetes được AWS quản lý control plane.", "Đã dùng Kubernetes, hoặc cần chạy được cả ở nơi khác.", "Phức tạp hơn và có phí theo giờ cho mỗi cluster."]
        ]
      },
      {
        label: "Khái niệm ECS",
        columns: ["Khái niệm", "Là gì", "Ghi nhớ"],
        rows: [
          ["Task definition", "Bản mô tả dạng JSON: image nào, bao nhiêu CPU/RAM, port, biến môi trường, IAM role.", "Giống khuôn mẫu, tương tự Launch Template của EC2."],
          ["Task", "Một lần chạy của task definition, gồm một hoặc nhiều container.", "Hợp với việc chạy xong rồi dừng (batch)."],
          ["Service", "Giữ cho luôn có đủ N task chạy, tự thay task lỗi, gắn với load balancer và auto scaling.", "Hợp với web/API chạy liên tục, tương tự ASG của EC2."],
          ["Cluster", "Nhóm logic chứa các task và service.", "Có thể chạy trên EC2, Fargate hoặc cả hai."]
        ]
      },
      {
        label: "Nơi chạy container",
        note: "Áp dụng cho cả ECS và EKS.",
        columns: ["Kiểu", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["EC2", "Container chạy trên các EC2 trong account của bạn.", "Cần GPU, kiểm soát hệ điều hành, hoặc tải lớn và đều để tận dụng RI/Spot.", "Bạn tự patch và scale EC2. Trả tiền theo EC2, kể cả khi còn trống."],
          ["Fargate", "Khai báo CPU/RAM cho từng task, AWS lo máy chủ.", "Muốn ít vận hành nhất, tải không đều.", "Trả tiền theo CPU/RAM của task. Không truy cập được máy chủ bên dưới."]
        ]
      },
      "<b>ECR:</b> registry lưu Docker image.",
      "<b>Task Role:</b> quyền cho <b>code trong container</b>, ví dụ đọc S3, ghi DynamoDB.",
      "<b>Task Execution Role:</b> quyền cho <b>ECS</b> khi khởi động task: pull image từ ECR, ghi log, lấy secret để đưa vào container.",
      "Lưu trữ dùng chung giữa các task: gắn <b>EFS</b>."
    ],
    examTips: [
      "Chạy container mà không muốn quản lý server → Fargate.",
      "Công ty đang dùng Kubernetes on-premises, muốn chuyển lên AWS → EKS.",
      "Các task ECS cần chia sẻ file → EFS.",
      "Container trong ECS bị từ chối truy cập S3 → cấp quyền trong Task Role.",
      "ECS task không pull được image từ ECR do thiếu quyền → kiểm tra Task Execution Role."
    ],
    compare: [
      ["Lambda", "Hàm ngắn hạn theo sự kiện, tối đa 15 phút. Container phù hợp service chạy liên tục."]
    ]
  },
  {
    id: "beanstalk",
    name: "Elastic Beanstalk",
    fullName: "AWS Elastic Beanstalk",
    category: "Compute",
    priority: 1,
    summary: "Đưa code lên, AWS tự dựng và vận hành EC2, ASG, load balancer. Dành cho ứng dụng web khi không muốn tự cấu hình hạ tầng.",
    keyPoints: [
      "<b>Cách hoạt động:</b> bạn upload code và chọn nền tảng (Java, .NET, Node.js, Python, PHP, Ruby, Go, Docker). Beanstalk tạo EC2, ASG, ELB, theo dõi health và lo việc deploy.",
      "<b>Khác với serverless:</b> tài nguyên vẫn nằm trong account và bạn vẫn chỉnh được (instance type, SSH vào máy). Beanstalk không tính phí riêng, chỉ trả tiền tài nguyên đã tạo.",
      {
        label: "Loại environment",
        columns: ["Loại", "Cách hoạt động", "Dùng khi"],
        rows: [
          ["Web server", "Nhận request HTTP, thường đứng sau load balancer.", "Website, API."],
          ["Worker", "Lấy việc từ một SQS queue để xử lý nền.", "Việc chạy lâu: gửi email, xử lý ảnh."]
        ]
      },
      {
        label: "Cách deploy",
        note: "Đánh đổi giữa tốc độ, chi phí và mức độ an toàn.",
        columns: ["Cách", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["All at once", "Cập nhật mọi instance cùng lúc.", "Dev/test.", "Nhanh nhất, nhưng <b>có downtime</b>."],
          ["Rolling", "Cập nhật từng nhóm instance.", "Production chấp nhận giảm công suất tạm thời.", "Không thêm chi phí, nhưng thiếu công suất trong lúc deploy."],
          ["Rolling with additional batch", "Thêm một nhóm instance mới trước rồi mới cập nhật lần lượt.", "Production phải giữ đủ công suất.", "Tốn thêm một chút chi phí, lâu hơn."],
          ["Immutable", "Tạo bộ instance mới trong ASG riêng, khỏe mới thay bộ cũ.", "Cần rollback nhanh và an toàn.", "Lỗi thì chỉ cần xóa bộ mới. Tạm thời tốn gấp đôi instance."],
          ["Traffic splitting", "Đưa một phần trăm traffic sang phiên bản mới để thử.", "Canary test.", "Cần có ALB."]
        ]
      },
      "<b>Database:</b> nên tạo RDS bên ngoài environment. RDS tạo bên trong bị gắn với vòng đời environment, xóa environment có thể mất luôn database."
    ],
    examTips: [
      "Developer chỉ muốn upload code web, không muốn tự cấu hình EC2, ELB, ASG → Elastic Beanstalk.",
      "Beanstalk cần deploy không downtime và rollback nhanh → Immutable."
    ],
    compare: [
      ["CloudFormation", "Mô tả được mọi loại hạ tầng bằng template, nhưng bạn phải tự viết. Beanstalk chỉ cho ứng dụng web và làm sẵn."],
      ["Fargate", "Chạy container, không có EC2 để quản lý. Beanstalk vẫn chạy trên EC2 trong account của bạn."],
      ["Lambda", "Chạy theo sự kiện, tối đa 15 phút, trả tiền theo lần chạy."]
    ]
  },

  // ───────────── STORAGE ─────────────
  {
    id: "s3",
    name: "S3",
    fullName: "Amazon Simple Storage Service",
    category: "Storage",
    priority: 3,
    summary: "Object storage gần như không giới hạn, độ bền 99.999999999% (11 số 9). Dịch vụ xuất hiện nhiều nhất trong đề.",
    keyPoints: [
      "Object tối đa <b>5 TB</b> (hiện nay: tới 50 TB từ 12/2025; đề thi có thể vẫn dùng số 5 TB). Nên dùng <b>Multipart Upload</b> cho file trên 100 MB, bắt buộc với file trên 5 GB.",
      "Nhất quán mạnh (strong read-after-write consistency).",
      "<b>Versioning:</b> giữ mọi phiên bản của object. Xóa thông thường chỉ thêm một delete marker, nên khôi phục được bằng cách xóa marker đó. Bật rồi thì chỉ tạm dừng được, không tắt hẳn.",
      "<b>MFA Delete:</b> bắt nhập mã MFA khi <b>xóa vĩnh viễn một phiên bản</b> hoặc đổi trạng thái versioning. Cần bật versioning, và chỉ root account bật được. Không cấm xóa hoàn toàn như Object Lock.",
      "<b>Replication:</b> CRR (khác region) / SRR (cùng region), yêu cầu bật versioning ở cả hai bucket.",
      {
        label: "Mã hóa",
        note: "Điểm khác nhau chính: ai giữ key và ai thực hiện mã hóa.",
        columns: ["Kiểu", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["SSE-S3", "S3 tự quản lý key và mã hóa. Mặc định cho mọi object mới.", "Chỉ cần mã hóa khi lưu trữ, không có yêu cầu thêm.", "Không phí, không kiểm soát hay audit được key."],
          ["SSE-KMS", "S3 mã hóa bằng key trong KMS.", "Cần kiểm soát ai được dùng key, cần audit qua CloudTrail.", "Người đọc cần cả quyền S3 lẫn quyền KMS. Có phí và giới hạn số request KMS; bật S3 Bucket Key để giảm."],
          ["SSE-C", "Bạn gửi key kèm mỗi request (bắt buộc HTTPS), S3 mã hóa rồi bỏ key đi.", "Phải tự giữ key nhưng muốn S3 làm việc mã hóa.", "Mất key là mất dữ liệu. Hiện nay: từ 04/2026 bị tắt mặc định ở bucket mới, muốn dùng phải bật lại."],
          ["Client-side encryption", "Ứng dụng mã hóa trước khi upload.", "AWS không được thấy dữ liệu gốc.", "Bạn tự lo cả mã hóa lẫn giải mã."]
        ]
      },
      {
        label: "Phân quyền",
        columns: ["Cơ chế", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["IAM policy", "Gắn vào user/role, quy định người đó làm được gì trên S3.", "Cấp quyền cho user/role trong account của mình.", "Nhìn từ phía <b>người dùng</b>."],
          ["Bucket Policy", "Gắn vào bucket, quy định ai được làm gì với bucket.", "Cho account khác truy cập, bắt buộc HTTPS, chỉ cho phép từ CloudFront hoặc một VPC Endpoint.", "Nhìn từ phía <b>tài nguyên</b>."],
          ["Block Public Access", "Công tắc chặn mọi truy cập public, đặt ở mức bucket hoặc cả account. Bật mặc định ở bucket mới.", "Đảm bảo không ai vô tình mở public.", "Thắng cả bucket policy và ACL: policy có cho public thì vẫn bị chặn."],
          ["ACL", "Cơ chế cũ, cấp quyền theo từng bucket hoặc object.", "Hầu như không cần nữa.", "Tắt mặc định ở bucket mới; nên dùng policy."]
        ]
      },
      "<b>Pre-signed URL:</b> cho phép upload/download tạm thời mà không cần public bucket.",
      "<b>Transfer Acceleration:</b> tăng tốc upload từ xa qua edge location.",
      {
        label: "Object Lock",
        note: "Chống sửa/xóa theo mô hình WORM (ghi một lần, đọc nhiều lần). Cần bật versioning, áp dụng cho từng phiên bản object.",
        columns: ["Chế độ", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["Governance", "Không ai xóa được trong thời hạn, trừ người có quyền đặc biệt (s3:BypassGovernanceRetention).", "Chống xóa nhầm nội bộ, vẫn để admin xử lý ngoại lệ.", "<b>Vẫn có người</b> bỏ qua được."],
          ["Compliance", "Không ai xóa được trong thời hạn, <b>kể cả root</b>. Không rút ngắn được thời hạn.", "Quy định pháp lý bắt buộc lưu N năm.", "Không có ngoại lệ. Đề ghi \"kể cả admin/root\" thì chọn chế độ này."],
          ["Legal Hold", "Khóa không có ngày hết hạn, đến khi người có quyền gỡ ra.", "Giữ bằng chứng cho vụ kiện, chưa biết bao lâu.", "Độc lập với hai chế độ trên, không cần đặt thời hạn."]
        ]
      },
      "<b>Glacier Vault Lock:</b> cũng là WORM nhưng đặt bằng policy cho cả một vault của Glacier; đã khóa thì không đổi policy được nữa. Dữ liệu trong bucket S3 thì dùng Object Lock.",
      "<b>S3 Event Notifications</b> → Lambda, SQS, SNS, EventBridge.",
      "Host static website; kết hợp CloudFront + <b>Origin Access Control (OAC)</b> để bucket không cần public."
    ],
    examTips: [
      "Chia sẻ file riêng tư tạm thời cho người dùng → Pre-signed URL.",
      "Dữ liệu không được sửa/xóa trong N năm (quy định pháp lý) → Object Lock Compliance mode.",
      "Cần audit việc sử dụng key mã hóa → SSE-KMS.",
      "Người dùng toàn cầu upload file lớn chậm → S3 Transfer Acceleration hoặc multipart upload.",
      "Chỉ cho phép truy cập S3 qua CloudFront → OAC + bucket policy.",
      "EC2 trong private subnet truy cập S3 không qua internet → VPC Gateway Endpoint.",
      "Chống xóa nhưng admin được cấp quyền vẫn xóa được khi cần → Object Lock Governance mode.",
      "Đảm bảo không bucket nào trong account bị public → Block Public Access ở mức account."
    ],
    compare: [
      ["EBS", "Block storage gắn với 1 EC2 trong 1 AZ, dùng làm ổ đĩa."],
      ["EFS", "File system NFS dùng chung cho nhiều EC2 Linux."]
    ]
  },
  {
    id: "s3-classes",
    name: "S3 Storage Classes & Lifecycle",
    fullName: "Amazon S3 Storage Classes",
    category: "Storage",
    priority: 3,
    summary: "Chọn lớp lưu trữ phù hợp tần suất truy cập để tối ưu chi phí. Gần như chắc chắn có câu hỏi về phần này.",
    keyPoints: [
      "<b>S3 Standard:</b> truy cập thường xuyên.",
      "<b>S3 Intelligent-Tiering:</b> tự chuyển tầng theo mức truy cập, không phí truy xuất; chỉ có phí giám sát nhỏ. Dùng khi <b>không biết trước</b> pattern truy cập.",
      "<b>S3 Standard-IA:</b> ít truy cập nhưng cần lấy ngay; có phí truy xuất, tối thiểu 30 ngày.",
      "<b>S3 One Zone-IA:</b> như Standard-IA nhưng chỉ 1 AZ, rẻ hơn; cho dữ liệu có thể tạo lại.",
      "<b>Glacier Instant Retrieval:</b> lưu trữ lâu dài, truy cập khoảng mỗi quý, lấy về trong mili giây.",
      "<b>Glacier Flexible Retrieval:</b> Expedited (1–5 phút), Standard (3–5 giờ), Bulk (5–12 giờ).",
      "<b>Glacier Deep Archive:</b> rẻ nhất; Standard trong 12 giờ, Bulk trong 48 giờ.",
      "<b>Lifecycle rules:</b> tự chuyển lớp lưu trữ hoặc xóa object/version cũ sau N ngày."
    ],
    examTips: [
      "Pattern truy cập không đoán trước được → Intelligent-Tiering.",
      "Dữ liệu lưu 7–10 năm cho tuân thủ, hiếm khi đọc, chấp nhận chờ 12 giờ → Glacier Deep Archive.",
      "Dữ liệu lưu trữ nhưng thỉnh thoảng cần lấy ngay trong mili giây → Glacier Instant Retrieval.",
      "Dữ liệu có thể tạo lại (thumbnail...) và ít truy cập → One Zone-IA.",
      "Log mới đọc nhiều trong 30 ngày, sau đó hiếm → Lifecycle: Standard → Standard-IA → Glacier."
    ],
    compare: []
  },
  {
    id: "ebs",
    name: "EBS",
    fullName: "Amazon Elastic Block Store",
    category: "Storage",
    priority: 3,
    summary: "Ổ đĩa mạng (block storage) gắn vào EC2, gắn với một AZ, dữ liệu vẫn còn khi stop instance.",
    keyPoints: [
      "Gắn với <b>1 AZ</b>. Muốn chuyển sang AZ hoặc region khác thì dùng <b>snapshot</b> (copy được sang region khác).",
      {
        label: "Loại volume",
        note: "SSD cho truy cập ngẫu nhiên (tính bằng IOPS), HDD cho đọc ghi tuần tự file lớn (tính bằng throughput).",
        columns: ["Loại", "Đặc điểm", "Dùng khi", "Phân biệt"],
        rows: [
          ["gp3 (SSD)", "Luôn có sẵn 3.000 IOPS và 125 MB/s ở mọi dung lượng; mua thêm IOPS, throughput riêng. Tối đa 16.000 IOPS (hiện nay: 80.000).", "Mặc định cho đa số: ổ boot, web, database vừa và nhỏ.", "IOPS <b>không phụ thuộc dung lượng</b>, giá mỗi GB rẻ hơn gp2."],
          ["gp2 (SSD)", "IOPS tính theo dung lượng: <b>3 IOPS mỗi GB</b>, tối thiểu 100, tối đa 16.000. Ổ dưới 1 TB burst được lên 3.000.", "Đời cũ, nên chuyển sang gp3.", "Muốn thêm IOPS phải mua thêm dung lượng. Ví dụ ổ 100 GB chỉ có mức nền 300 IOPS."],
          ["io1 / io2 (SSD)", "Đặt trước số IOPS và được đảm bảo. io2 tối đa 256.000 IOPS.", "Database quan trọng cần IOPS cao và ổn định.", "Đắt nhất. Có <b>Multi-Attach</b>: gắn một ổ vào nhiều EC2 trong cùng AZ. io2 có độ bền 99,999% (các loại khác khoảng 99,8–99,9%)."],
          ["st1 (HDD)", "Tối ưu throughput, tối đa 500 MB/s.", "Big data, log, data warehouse: đọc ghi tuần tự, thường xuyên.", "Không làm ổ boot được. IOPS thấp, không hợp với database."],
          ["sc1 (HDD)", "Throughput tối đa 250 MB/s.", "Dữ liệu ít truy cập, cần chi phí thấp nhất.", "Rẻ nhất trong các loại EBS. Không làm ổ boot được."]
        ]
      },
      "Mã hóa bằng KMS; snapshot của volume mã hóa cũng được mã hóa. Có thể bật mã hóa mặc định cho cả region.",
      "<b>Multi-Attach:</b> ngoại lệ duy nhất cho quy tắc \"một EBS volume chỉ gắn vào một instance\". Điều kiện: chỉ <b>io1/io2</b> (gp3, st1, sc1 không có); mọi instance ở <b>cùng AZ</b> với volume; tối đa <b>16</b> instance Nitro; phải dùng <b>cluster-aware file system</b>, vì ext4/XFS thông thường sẽ hỏng dữ liệu khi nhiều máy cùng ghi.",
      "<b>Data Lifecycle Manager</b> tự động tạo và xóa snapshot theo lịch.",
      "Mặc định root volume bị xóa khi terminate (DeleteOnTermination)."
    ],
    examTips: [
      "Database cần IOPS cao, ổn định → io2 / io1. Mốc nhận biết: trên 16.000 IOPS, hoặc đề có \"sub-millisecond latency\", \"99.999% durability\", \"mission-critical\" → io2 Block Express.",
      "Nhiều instance cùng AZ cần đọc ghi đồng thời một <b>block</b> volume → io1/io2 Multi-Attach. Cần file system dùng chung, nhiều AZ → EFS.",
      "Cần tối ưu chi phí cho ổ SSD thông thường → gp3 (rẻ hơn gp2, IOPS cấu hình độc lập).",
      "Mã hóa volume chưa mã hóa có sẵn → tạo snapshot → copy snapshot có bật mã hóa → tạo volume mới.",
      "Cần ổ đĩa dùng chung cho nhiều instance ở nhiều AZ → EFS, không phải EBS.",
      "Ổ gp2 nhỏ bị thiếu IOPS, muốn tăng mà không tăng dung lượng → chuyển sang gp3.",
      "Đọc ghi tuần tự file lớn, thường xuyên, chi phí thấp → st1."
    ],
    compare: [
      ["Instance Store", "Nhanh hơn (ổ NVMe cục bộ, không qua mạng) và đã gồm trong giá instance, nhưng mất dữ liệu khi stop/terminate. Dữ liệu tạm, scratch, tạo lại được → Instance Store; cần bền vững, mission-critical → io2."],
      ["EFS", "Dùng chung cho nhiều EC2 trên nhiều AZ, tự co giãn dung lượng."]
    ]
  },
  {
    id: "efs-fsx",
    name: "EFS & FSx",
    fullName: "Amazon Elastic File System / Amazon FSx",
    category: "Storage",
    priority: 3,
    summary: "Các dịch vụ file system dùng chung, được quản lý. EFS cho Linux (NFS); FSx cho Windows, HPC và các hệ thống file chuyên dụng.",
    keyPoints: [
      "<b>EFS:</b> NFS, chỉ cho Linux, nhiều EC2 trên nhiều AZ cùng mount; tự co giãn dung lượng; trả tiền theo dung lượng dùng.",
      {
        label: "Loại EFS",
        columns: ["Loại", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["Regional", "Lưu dữ liệu trên nhiều AZ.", "Production, cần chịu được sự cố một AZ.", "Mặc định nên chọn."],
          ["One Zone", "Lưu dữ liệu trong một AZ.", "Dev/test, dữ liệu tạo lại được.", "Rẻ hơn, nhưng AZ gặp sự cố thì không truy cập được và có thể mất dữ liệu."]
        ]
      },
      {
        label: "EFS throughput mode",
        columns: ["Chế độ", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["Elastic", "Tự tăng giảm theo tải, trả theo lượng dữ liệu đọc ghi.", "Tải khó đoán, tăng đột biến.", "AWS khuyên dùng cho file system mới."],
          ["Provisioned", "Đặt trước mức throughput, không phụ thuộc dung lượng.", "Biết rõ mức cần và dùng đều.", "Trả tiền cho mức đã đặt."],
          ["Bursting", "Throughput tăng theo dung lượng đang lưu, tích credit để burst.", "Dung lượng lớn, tải vừa phải.", "File system ít dữ liệu dễ cạn credit và bị chậm. Khi đó đổi sang Elastic hoặc Provisioned."]
        ]
      },
      {
        label: "EFS performance mode",
        columns: ["Chế độ", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["General Purpose", "Mặc định, latency thấp nhất cho mỗi thao tác file.", "Web server, CMS, home directory, ứng dụng nhạy với độ trễ.", "AWS khuyên dùng cho hầu hết workload, nhất là khi kết hợp Elastic throughput."],
          ["Max I/O", "Tổng throughput và IOPS cao hơn, chịu được hàng nghìn client truy cập song song, đổi lại latency cao hơn.", "Big data, media processing, xử lý song song quy mô lớn.", "Là lựa chọn legacy. Không dùng được với One Zone hay Elastic throughput."]
        ]
      },
      "<b>EFS storage class:</b> Standard (hay dùng), Infrequent Access (ít dùng), Archive (hiếm khi dùng). Lifecycle policy tự chuyển file theo số ngày không truy cập. Hai lớp sau lưu rẻ hơn nhưng tính phí khi đọc.",
      "<b>FSx for Windows File Server:</b> giao thức SMB, tích hợp Active Directory, hỗ trợ NTFS, có Multi-AZ.",
      "<b>FSx for Lustre:</b> file system hiệu năng cao cho HPC và ML, tích hợp trực tiếp với S3.",
      "<b>FSx for NetApp ONTAP:</b> hỗ trợ NFS, SMB, iSCSI; phù hợp khi di chuyển hệ thống NetApp.",
      "<b>FSx for OpenZFS:</b> di chuyển hệ thống ZFS."
    ],
    examTips: [
      "Nhiều EC2 Linux cần dùng chung file → EFS.",
      "Ứng dụng Windows cần file share SMB và Active Directory → FSx for Windows File Server.",
      "HPC hoặc ML training cần throughput rất cao, dữ liệu gốc trên S3 → FSx for Lustre.",
      "EFS lưu ít dữ liệu nhưng cần throughput cao → Elastic hoặc Provisioned throughput.",
      "Big data hoặc xử lý song song quy mô lớn trên EFS → Max I/O performance mode. Cần latency thấp → General Purpose. Lưu ý: Bursting và Provisioned là throughput mode, không phải performance mode.",
      "Giảm chi phí EFS khi phần lớn file ít được truy cập → lifecycle policy sang Infrequent Access."
    ],
    compare: [
      ["EBS", "Gắn với 1 instance (trừ io1/io2 Multi-Attach) và 1 AZ."],
      ["S3", "Object storage truy cập qua API, không phải file system."]
    ]
  },
  {
    id: "hybrid-storage",
    name: "Storage Gateway, DataSync & Snow",
    fullName: "AWS Storage Gateway / AWS DataSync / AWS Snow Family / AWS Transfer Family",
    category: "Storage",
    priority: 2,
    summary: "Các dịch vụ kết nối lưu trữ on-premises với AWS và di chuyển dữ liệu lớn.",
    keyPoints: [
      {
        label: "Storage Gateway",
        note: "Cầu nối lâu dài: ứng dụng on-premises dùng giao thức quen thuộc, dữ liệu nằm trên AWS. Chọn loại theo giao thức ứng dụng đang dùng.",
        columns: ["Loại", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["S3 File Gateway", "Chia sẻ file qua NFS/SMB, mỗi file thành một object trong S3. Cache cục bộ dữ liệu hay dùng.", "Ứng dụng dùng file nhưng muốn lưu trên S3.", "Đọc được object trực tiếp từ S3 và dùng được lifecycle."],
          ["FSx File Gateway", "Truy cập FSx for Windows qua SMB, có cache cục bộ.", "Văn phòng dùng file share Windows với Active Directory.", "Hiện nay: không nhận khách hàng mới từ 28/10/2024."],
          ["Volume Gateway – Cached", "Ổ đĩa iSCSI. <b>Dữ liệu chính nằm trên AWS</b>, on-premises chỉ giữ phần hay dùng.", "Muốn giảm dung lượng lưu trữ tại chỗ.", "Dữ liệu ít dùng phải tải từ AWS nên chậm hơn."],
          ["Volume Gateway – Stored", "Ổ đĩa iSCSI. <b>Toàn bộ dữ liệu nằm on-premises</b>, sao lưu bất đồng bộ lên AWS thành EBS snapshot.", "Cần độ trễ thấp với toàn bộ dữ liệu, dùng AWS làm backup/DR.", "Không giảm được dung lượng tại chỗ."],
          ["Tape Gateway", "Giả lập thư viện băng từ (VTL), lưu băng ảo vào S3 và Glacier.", "Thay băng từ mà giữ nguyên phần mềm backup.", "Chỉ dùng cho backup, không phải lưu trữ file hằng ngày."]
        ]
      },
      "<b>DataSync:</b> đồng bộ và di chuyển dữ liệu online từ NFS/SMB/HDFS sang S3, EFS, FSx; có lập lịch; giữ metadata và quyền file.",
      "<b>Snow Family</b> (Snowball Edge...): thiết bị vật lý chở dữ liệu khi mạng chậm hoặc dữ liệu cỡ hàng chục TB đến PB; có tính năng edge computing (hiện nay: từ 07/11/2025 Snowball Edge chỉ còn cho khách hàng cũ; AWS gợi ý DataSync cho chuyển online, AWS Data Transfer Terminal cho chuyển vật lý, Outposts cho edge computing).",
      "<b>Transfer Family:</b> dịch vụ SFTP/FTPS/FTP được quản lý, lưu vào S3 hoặc EFS."
    ],
    examTips: [
      "Mạng yếu, dữ liệu hàng trăm TB, cần chuyển trong vài tuần → Snowball.",
      "Chuyển dữ liệu online định kỳ từ NAS on-premises sang EFS/S3 → DataSync.",
      "Ứng dụng on-premises vẫn dùng NFS/SMB nhưng muốn lưu trên S3 → S3 File Gateway.",
      "Thay hệ thống backup băng từ → Tape Gateway.",
      "Đối tác gửi file qua SFTP → Transfer Family.",
      "Ổ iSCSI on-premises, cần truy cập nhanh toàn bộ dữ liệu và backup lên AWS → Volume Gateway Stored.",
      "Ổ iSCSI on-premises sắp hết dung lượng, chỉ một phần dữ liệu hay dùng → Volume Gateway Cached."
    ],
    compare: []
  },

  // ───────────── DATABASE ─────────────
  {
    id: "rds",
    name: "RDS",
    fullName: "Amazon Relational Database Service",
    category: "Database",
    priority: 3,
    summary: "Database quan hệ được quản lý: MySQL, PostgreSQL, MariaDB, Oracle, SQL Server, Db2.",
    keyPoints: [
      {
        label: "Multi-AZ và Read Replica",
        note: "Multi-AZ để không bị gián đoạn. Read Replica để đọc nhanh hơn. Đề rất hay đánh tráo hai thứ này.",
        columns: ["Kiểu", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["Multi-AZ DB instance", "1 standby ở AZ khác, sao chép <b>đồng bộ</b>. Lỗi thì tự failover bằng cách đổi DNS, endpoint giữ nguyên, thường mất 1–2 phút.", "High availability cho mọi engine.", "Standby <b>không phục vụ đọc</b>."],
          ["Multi-AZ DB cluster", "1 writer và <b>2 standby đọc được</b> ở 3 AZ, sao chép bán đồng bộ. Failover thường dưới 35 giây.", "Cần vừa HA, vừa failover nhanh, vừa thêm khả năng đọc.", "Chỉ cho MySQL và PostgreSQL."],
          ["Read Replica", "Bản sao <b>bất đồng bộ</b>, có endpoint riêng, đặt được ở region khác.", "Tách truy vấn đọc, báo cáo; DR sang region khác.", "Không tự failover, phải promote thủ công. Dữ liệu có thể trễ. Ứng dụng phải tự trỏ truy vấn đọc tới replica. Phí data transfer: <b>cùng region thì miễn phí</b> (kể cả cùng AZ hay khác AZ), <b>khác region thì mất phí</b>."]
        ]
      },
      "<b>Automated backup:</b> giữ 1–35 ngày, hỗ trợ point-in-time restore. Manual snapshot giữ tới khi tự xóa.",
      "<b>Mã hóa:</b> chỉ bật được khi tạo. Muốn mã hóa DB có sẵn: snapshot → copy có mã hóa → restore. <b>Không tạo được encrypted read replica từ DB chưa mã hóa</b> (replica phải cùng trạng thái mã hóa với DB nguồn).",
      "<b>RDS Proxy:</b> gom kết nối (connection pooling), giảm thời gian failover, hữu ích với Lambda.",
      "<b>Storage Auto Scaling</b> tự tăng dung lượng ổ.",
      "Xác thực IAM Database Authentication (MySQL/PostgreSQL); lưu mật khẩu trong Secrets Manager.",
      "<b>RDS Custom:</b> cho phép truy cập OS (Oracle, SQL Server)."
    ],
    examTips: [
      "Cần chịu lỗi AZ, tự failover → Multi-AZ.",
      "DB quá tải do nhiều truy vấn đọc (báo cáo) → Read Replica.",
      "DR sang region khác → Cross-Region Read Replica (hoặc Aurora Global Database).",
      "Phí data transfer khi replicate: trong cùng region (Read Replica hay Multi-AZ) thì <b>miễn phí</b>; sang region khác thì <b>mất phí</b>.",
      "Mã hóa DB đang chạy chưa mã hóa → snapshot → copy mã hóa → restore. Loại đáp án \"modify DB để bật mã hóa\" và \"tạo encrypted read replica\".",
      "Cần quyền truy cập hệ điều hành của DB → RDS Custom hoặc tự cài trên EC2.",
      "MySQL/PostgreSQL cần failover nhanh và standby phục vụ được truy vấn đọc → Multi-AZ DB cluster."
    ],
    compare: [
      ["Aurora", "Hiệu năng cao hơn, lưu trữ tự co giãn, failover nhanh hơn; chỉ tương thích MySQL/PostgreSQL."],
      ["DynamoDB", "NoSQL, serverless, scale gần như không giới hạn, không hỗ trợ join như SQL."]
    ]
  },
  {
    id: "aurora",
    name: "Aurora",
    fullName: "Amazon Aurora",
    category: "Database",
    priority: 3,
    summary: "Database quan hệ của AWS, tương thích MySQL/PostgreSQL, hiệu năng cao, lưu trữ phân tán trên 3 AZ.",
    keyPoints: [
      "Lưu <b>6 bản sao trên 3 AZ</b>; storage tự tăng tới 128 TB (hiện nay: tới 256 TiB từ Aurora MySQL 3.10 / PostgreSQL 17.5, 16.9, 15.13 trở lên).",
      "Tối đa <b>15 Aurora Replicas</b>, failover thường dưới 30 giây.",
      {
        label: "Endpoints",
        note: "Ứng dụng kết nối qua endpoint thay vì trỏ vào từng instance, nên failover xong không phải đổi cấu hình.",
        columns: ["Endpoint", "Trỏ tới đâu", "Dùng khi", "Phân biệt"],
        rows: [
          ["Cluster (writer)", "Instance đang làm primary.", "Ghi dữ liệu.", "Tự trỏ sang primary mới sau failover."],
          ["Reader", "Chia kết nối ra các Aurora Replica.", "Truy vấn đọc thông thường.", "Cân bằng theo <b>kết nối</b>, không theo từng câu truy vấn."],
          ["Custom", "Nhóm instance do bạn chọn.", "Dành riêng vài replica cấu hình lớn cho báo cáo.", "Báo cáo nặng không ảnh hưởng người dùng chính."],
          ["Instance", "Đúng một instance cụ thể.", "Kiểm tra, chẩn đoán lỗi.", "Instance hỏng thì không tự chuyển, không nên dùng cho ứng dụng."]
        ]
      },
      "<b>Aurora Serverless v2:</b> tự scale capacity theo tải, hợp với tải không đều hoặc khó đoán.",
      "<b>Aurora Global Database:</b> sao chép sang tối đa 5 region phụ (hiện nay: tối đa 10; mỗi region phụ thêm vào làm primary bớt 1 Aurora Replica) với độ trễ thường dưới 1 giây; RTO khoảng dưới 1 phút.",
      "<b>Backtrack:</b> tua ngược database về thời điểm cũ ngay trên cluster hiện tại, tính bằng phút. Chỉ có ở Aurora MySQL. Khác với point-in-time restore: restore tạo ra cluster mới.",
      "<b>Database Cloning:</b> tạo bản sao nhanh vì ban đầu dùng chung dữ liệu với bản gốc, chỉ lưu thêm phần thay đổi (copy-on-write). Dùng để test với dữ liệu production mà không ảnh hưởng bản gốc."
    ],
    examTips: [
      "Database quan hệ toàn cầu, đọc độ trễ thấp ở nhiều region, DR với RPO/RTO rất thấp → Aurora Global Database.",
      "Tải không đoán trước được, muốn trả tiền theo mức sử dụng → Aurora Serverless v2.",
      "Tách truy vấn báo cáo ra replica riêng → Custom endpoint.",
      "Xóa nhầm dữ liệu trên Aurora MySQL, cần quay lại nhanh tại chỗ → Backtrack.",
      "Cần bản sao database production để test, nhanh và ít tốn dung lượng → Aurora cloning."
    ],
    compare: [
      ["RDS", "Hỗ trợ nhiều engine hơn (Oracle, SQL Server...), rẻ hơn với tải nhỏ."]
    ]
  },
  {
    id: "dynamodb",
    name: "DynamoDB",
    fullName: "Amazon DynamoDB",
    category: "Database",
    priority: 3,
    summary: "NoSQL key-value/document, serverless, độ trễ mili giây một chữ số ở mọi quy mô.",
    keyPoints: [
      "Primary key: Partition key, hoặc Partition key + Sort key. Item tối đa <b>400 KB</b>.",
      {
        label: "Capacity mode",
        columns: ["Chế độ", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["On-Demand", "Trả theo số request thực tế, tự co giãn, không cần đặt trước.", "Tải khó đoán, tăng đột biến, ứng dụng mới.", "Ít vận hành nhất, nhưng thường đắt hơn nếu tải đều và sử dụng cao."],
          ["Provisioned", "Đặt trước số RCU/WCU mỗi giây, có thể bật auto scaling.", "Tải đều hoặc dự đoán được.", "Vượt mức đã đặt thì bị throttle. Mua được reserved capacity để giảm giá."]
        ]
      },
      "<b>RCU (đọc):</b> 1 RCU = mỗi giây 1 lần đọc strongly consistent, hoặc 2 lần đọc eventually consistent, cho item tới <b>4 KB</b>. Ví dụ đọc 10 item 6 KB mỗi giây: 6 KB làm tròn thành 8 KB = 2 đơn vị, nên cần 20 RCU (strongly) hoặc 10 RCU (eventually).",
      "<b>WCU (ghi):</b> 1 WCU = mỗi giây 1 lần ghi item tới <b>1 KB</b>. Ví dụ ghi 10 item 2,5 KB mỗi giây: làm tròn thành 3 KB, nên cần 30 WCU. Đọc/ghi kiểu transaction tốn gấp đôi.",
      {
        label: "Kiểu đọc",
        columns: ["Kiểu", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["Eventually consistent", "Có thể chưa thấy dữ liệu vừa ghi (thường trễ dưới 1 giây). Là mặc định.", "Chấp nhận dữ liệu cũ trong chốc lát: feed, danh sách sản phẩm.", "Rẻ bằng một nửa."],
          ["Strongly consistent", "Luôn trả về dữ liệu mới nhất đã ghi thành công.", "Phải đúng ngay: số dư, tồn kho.", "Tốn gấp đôi RCU, không dùng được trên GSI."]
        ]
      },
      {
        label: "Index",
        note: "Dùng để truy vấn theo thuộc tính không nằm trong primary key mà không phải quét cả bảng.",
        columns: ["Loại", "Cấu trúc", "Dùng khi", "Phân biệt"],
        rows: [
          ["LSI (Local)", "Cùng partition key với bảng, khác sort key.", "Cùng một nhóm dữ liệu nhưng cần sắp xếp/lọc kiểu khác.", "Phải tạo <b>cùng lúc với bảng</b>. Dùng chung capacity của bảng, đọc strongly consistent được."],
          ["GSI (Global)", "Partition key và sort key tùy chọn.", "Truy vấn theo thuộc tính hoàn toàn khác (ví dụ tìm theo email).", "Tạo <b>lúc nào cũng được</b>. Có capacity riêng, chỉ đọc eventually consistent."]
        ]
      },
      "<b>DAX:</b> cache in-memory cho DynamoDB, độ trễ đọc ở mức micro giây.",
      "<b>DynamoDB Streams:</b> ghi lại thay đổi item, kích hoạt Lambda.",
      "<b>Global Tables:</b> bảng multi-region, multi-active (đọc ghi ở mọi region).",
      "<b>TTL</b> tự xóa item hết hạn (session...). <b>PITR</b> khôi phục tới bất kỳ thời điểm nào trong 35 ngày gần nhất (hiện nay: cấu hình được từ 1 đến 35 ngày).",
      "Export sang S3 để phân tích bằng Athena."
    ],
    examTips: [
      "Dữ liệu session, giỏ hàng, game leaderboard, IoT, schema linh hoạt → DynamoDB.",
      "Cần đọc ở mức micro giây cho DynamoDB → DAX (không phải ElastiCache).",
      "Ứng dụng toàn cầu cần ghi ở nhiều region → Global Tables.",
      "Xử lý ngay khi có item mới được ghi → DynamoDB Streams + Lambda.",
      "Tải thất thường, không muốn tính capacity → On-Demand mode.",
      "Bảng đã có sẵn, cần truy vấn theo thuộc tính khác → thêm GSI.",
      "Ứng dụng phải đọc được ngay dữ liệu vừa ghi → strongly consistent read."
    ],
    compare: [
      ["RDS / Aurora", "SQL quan hệ, hỗ trợ join và transaction phức tạp."],
      ["ElastiCache", "Cache in-memory đa dụng, không phải database chính."]
    ]
  },
  {
    id: "elasticache",
    name: "ElastiCache",
    fullName: "Amazon ElastiCache (Redis OSS / Valkey / Memcached)",
    category: "Database",
    priority: 2,
    summary: "Cache in-memory được quản lý, giảm tải cho database và lưu session.",
    keyPoints: [
      {
        label: "Chọn engine",
        columns: ["Engine", "Đặc điểm", "Dùng khi", "Phân biệt"],
        rows: [
          ["Redis / Valkey", "Có replication, Multi-AZ với auto failover, lưu xuống đĩa, backup; nhiều cấu trúc dữ liệu (sorted set, list, hash).", "Cần HA, giữ dữ liệu, leaderboard, pub/sub, lưu session.", "Đề nhắc tới HA, backup hoặc leaderboard thì chọn loại này."],
          ["Memcached", "Key-value đơn giản, đa luồng, chia dữ liệu ra nhiều node (sharding).", "Chỉ cần cache đơn giản, mất cũng không sao.", "Không replication, không lưu xuống đĩa: node hỏng là mất phần cache đó."]
        ]
      },
      {
        label: "Chiến lược cache",
        note: "Hai cách này thường được dùng kết hợp.",
        columns: ["Chiến lược", "Cách hoạt động", "Ưu điểm", "Nhược điểm"],
        rows: [
          ["Lazy loading (cache-aside)", "Đọc cache trước. Không có (cache miss) thì đọc database rồi ghi vào cache.", "Chỉ cache dữ liệu thật sự được đọc. Cache hỏng thì ứng dụng vẫn chạy, chỉ chậm hơn.", "Lần đọc đầu chậm. Dữ liệu trong cache có thể bị <b>cũ</b> khi database thay đổi."],
          ["Write-through", "Mỗi lần ghi database thì ghi luôn vào cache.", "Dữ liệu trong cache luôn mới.", "Ghi chậm hơn, và cache chứa cả dữ liệu không ai đọc. Node mới thì trống cho đến khi có lượt ghi."]
        ]
      },
      "<b>TTL:</b> thời gian sống của dữ liệu trong cache, hết hạn thì tự xóa. Giới hạn thời gian dữ liệu bị cũ (Lazy loading) và dọn dữ liệu không dùng (Write-through).",
      "Thường đòi hỏi <b>sửa code ứng dụng</b> để dùng cache.",
      "Lưu session để ứng dụng trở nên stateless."
    ],
    examTips: [
      "Giảm tải đọc cho RDS với truy vấn lặp lại → ElastiCache.",
      "Cache cần HA, backup hoặc leaderboard → Redis / Valkey.",
      "Cache đơn giản, đa luồng, mất cũng không sao → Memcached.",
      "Muốn ứng dụng stateless, lưu session bên ngoài → ElastiCache hoặc DynamoDB.",
      "Cache phải luôn khớp với dữ liệu mới ghi vào database → Write-through.",
      "Chỉ cache dữ liệu được đọc, chấp nhận cũ trong thời gian ngắn → Lazy loading + TTL."
    ],
    compare: [
      ["DAX", "Chỉ dùng cho DynamoDB, gần như không cần sửa code."],
      ["Read Replica", "Giảm tải đọc ở mức database, không cần sửa logic cache."]
    ]
  },
  {
    id: "analytics",
    name: "Redshift, Athena & Glue",
    fullName: "Amazon Redshift / Amazon Athena / AWS Glue",
    category: "Database",
    priority: 2,
    summary: "Các dịch vụ phân tích dữ liệu: data warehouse, truy vấn SQL trực tiếp trên S3 và ETL.",
    keyPoints: [
      "<b>Redshift:</b> data warehouse (OLAP), lưu theo cột; dùng cho BI và báo cáo phức tạp. Có <b>Redshift Spectrum</b> để truy vấn dữ liệu trên S3 và bản Redshift Serverless.",
      "<b>Athena:</b> serverless, chạy SQL trực tiếp trên dữ liệu S3, trả tiền theo lượng dữ liệu quét. Dùng định dạng cột (<b>Parquet/ORC</b>), nén và partition để giảm chi phí.",
      "<b>Glue:</b> ETL serverless; <b>Glue Data Catalog</b> lưu metadata (schema) cho Athena, Redshift Spectrum, EMR. Glue Crawler tự phát hiện schema.",
      "<b>EMR:</b> cluster Hadoop/Spark được quản lý cho xử lý big data.",
      "<b>QuickSight:</b> dashboard BI.",
      "<b>OpenSearch:</b> tìm kiếm full-text và phân tích log.",
      "<b>Lake Formation:</b> xây data lake trên S3 với phân quyền chi tiết."
    ],
    examTips: [
      "Truy vấn ad-hoc log trên S3, không muốn quản lý hạ tầng → Athena.",
      "Giảm chi phí Athena → chuyển sang Parquet, nén, partition.",
      "Chuyển CSV sang Parquet → Glue ETL job.",
      "Data warehouse cho báo cáo BI phức tạp trên dữ liệu lớn → Redshift.",
      "Tìm kiếm full-text → OpenSearch."
    ],
    compare: [
      ["RDS", "OLTP (giao dịch), không tối ưu cho phân tích dữ liệu lớn."]
    ]
  },
  {
    id: "purpose-built-db",
    name: "Neptune, DocumentDB, Keyspaces...",
    fullName: "Amazon Neptune / DocumentDB / Keyspaces / Timestream / MemoryDB",
    category: "Database",
    priority: 2,
    summary: "Các database chuyên cho một kiểu dữ liệu. Đề thường chỉ cần bạn nhận ra từ khóa và chọn đúng tên.",
    keyPoints: [
      {
        label: "Database chuyên dụng",
        columns: ["Dịch vụ", "Kiểu dữ liệu", "Dùng khi", "Từ khóa trong đề"],
        rows: [
          ["Neptune", "<b>Đồ thị</b>: các điểm và mối quan hệ giữa chúng.", "Mạng xã hội, gợi ý kết bạn, phát hiện gian lận, knowledge graph.", "graph, relationships, Gremlin, SPARQL, openCypher"],
          ["DocumentDB", "<b>Document JSON</b>, tương thích API của MongoDB.", "Chuyển ứng dụng MongoDB lên AWS; catalog, hồ sơ người dùng.", "MongoDB"],
          ["Keyspaces", "<b>Wide-column</b>, tương thích Apache Cassandra, serverless.", "Chuyển ứng dụng Cassandra lên AWS mà không quản lý cluster.", "Cassandra, CQL"],
          ["Timestream", "<b>Chuỗi thời gian</b>: giá trị gắn với mốc thời gian.", "Dữ liệu cảm biến IoT, metric vận hành.", "time series. Hiện nay: bản LiveAnalytics không nhận khách mới từ 20/06/2025, AWS hướng sang Timestream for InfluxDB."],
          ["MemoryDB", "In-memory tương thích Redis/Valkey, <b>lưu bền</b> trên nhiều AZ.", "Muốn dùng Redis làm database chính, không chỉ làm cache.", "Redis-compatible, durable"]
        ]
      },
      {
        label: "Chọn database theo nhu cầu",
        note: "Bảng tổng hợp cả những database ở các mục khác.",
        columns: ["Nhu cầu", "Chọn"],
        rows: [
          ["SQL, transaction, join", "RDS / Aurora"],
          ["Key-value, scale rất lớn, serverless", "DynamoDB"],
          ["Cache, độ trễ dưới mili giây", "ElastiCache (riêng DynamoDB thì DAX)"],
          ["Phân tích, báo cáo trên dữ liệu lớn (OLAP)", "Redshift"],
          ["Truy vấn SQL trực tiếp trên file ở S3", "Athena"],
          ["Tìm kiếm full-text, phân tích log", "OpenSearch"]
        ]
      },
      "<b>QLDB</b> (sổ cái không sửa được) đã ngừng hoạt động từ 07/2025. Tài liệu ôn cũ có thể vẫn nhắc tới."
    ],
    examTips: [
      "Tìm bạn của bạn bè, gợi ý dựa trên quan hệ → Neptune.",
      "Chuyển ứng dụng MongoDB lên AWS, sửa code ít nhất → DocumentDB.",
      "Chuyển cluster Cassandra sang dịch vụ managed → Keyspaces.",
      "Lưu và phân tích dữ liệu cảm biến theo thời gian → Timestream.",
      "Cần API Redis nhưng không được mất dữ liệu → MemoryDB."
    ],
    compare: [
      ["DynamoDB", "Cũng lưu document và key-value, nhưng API riêng của AWS. Đề nói ứng dụng đang dùng MongoDB hoặc Cassandra thì chọn DocumentDB hoặc Keyspaces."],
      ["ElastiCache", "Dùng làm cache, có thể mất dữ liệu mới ghi. MemoryDB lưu bền nên làm được database chính."]
    ]
  },

  // ───────────── NETWORKING ─────────────
  {
    id: "vpc",
    name: "VPC",
    fullName: "Amazon Virtual Private Cloud",
    category: "Networking",
    priority: 3,
    summary: "Mạng riêng ảo trên AWS. Phần nền tảng cho rất nhiều câu hỏi về bảo mật và kết nối.",
    keyPoints: [
      "<b>Subnet</b> gắn với 1 AZ. Public subnet có route tới <b>Internet Gateway</b>; private subnet thì không.",
      "<b>NAT Gateway:</b> cho instance trong private subnet đi ra internet (không cho chiều vào). Đặt trong public subnet, gắn với 1 AZ; để HA cần <b>mỗi AZ một NAT Gateway</b>.",
      "<b>Security Group:</b> ở mức instance/ENI, <b>stateful</b>, chỉ có rule Allow, có thể tham chiếu SG khác.",
      "<b>NACL:</b> ở mức subnet, <b>stateless</b> (phải mở cả chiều về, ephemeral ports), có Allow và <b>Deny</b>. Rule xét từ số nhỏ đến số lớn, <b>khớp rule đầu tiên thì dừng</b>, nên rule Deny phải có số nhỏ hơn rule Allow. NACL default cho phép tất cả; NACL tự tạo chặn tất cả cho tới khi thêm rule.",
      "<b>VPC Endpoints:</b> Gateway Endpoint (chỉ S3 và DynamoDB, miễn phí, thêm vào route table) · Interface Endpoint (PrivateLink, tạo ENI, dùng cho hầu hết dịch vụ, có phí).",
      "<b>VPC Peering:</b> nối 2 VPC, <b>không bắc cầu</b> (non-transitive), CIDR không được trùng.",
      "<b>Transit Gateway:</b> hub kết nối nhiều VPC và on-premises, có bắc cầu.",
      "<b>VPC Sharing (qua RAM):</b> account sở hữu VPC chia sẻ subnet cho các account khác trong cùng AWS Organizations. Các account đó chạy EC2, RDS... ngay trong subnet được chia sẻ, nên giao tiếp nội bộ VPC mà không cần peering hay Transit Gateway. <b>Không tốn phí chia sẻ</b>, chỉ dùng được trong <b>cùng Region</b>. Account được chia sẻ không sửa được VPC, subnet, route table.",
      {
        label: "Nối mạng riêng giữa nhiều VPC/account: so sánh chi phí",
        columns: ["Cách", "Phí", "Đặc điểm", "Dùng khi"],
        rows: [
          ["VPC Sharing (RAM)", "<b>Không có phí chia sẻ</b>. Traffic trong cùng AZ miễn phí", "Một VPC chung, chỉ trong cùng Region", "Nhiều account cùng Organizations, cùng Region, <b>rẻ nhất</b>"],
          ["VPC Peering", "Không có phí theo giờ, chỉ tính phí data đi qua AZ khác", "Không bắc cầu, cần n(n-1)/2 kết nối", "Ít VPC, kể cả khác Region hoặc khác Organizations"],
          ["Transit Gateway", "Phí theo giờ cho mỗi attachment + phí mỗi GB xử lý", "Hub, có bắc cầu, nối được on-premises", "Nhiều VPC, nhiều Region, hybrid, ít công quản lý"],
          ["PrivateLink", "Phí theo giờ cho mỗi endpoint + phí mỗi GB", "Chỉ mở <b>một service</b>, không nối cả mạng", "Cung cấp service cho VPC hoặc account khác"]
        ]
      },
      "<b>DNS attributes của VPC:</b> <b>enableDnsSupport</b> (DNS resolution, dùng Amazon-provided DNS / Route 53 Resolver) và <b>enableDnsHostnames</b> (gán DNS hostname cho instance có public IP). Muốn dùng <b>private hosted zone</b> hoặc private DNS của Interface Endpoint thì phải bật <b>cả hai</b>.",
      "<b>VPC Flow Logs:</b> ghi log traffic IP để gửi tới CloudWatch Logs hoặc S3.",
      "<b>Bastion host</b> hoặc tốt hơn là <b>SSM Session Manager</b> để truy cập instance private."
    ],
    examTips: [
      "Chặn một IP cụ thể → NACL Deny (Security Group không có Deny).",
      "Instance private cần tải bản cập nhật từ internet → NAT Gateway.",
      "Truy cập S3/DynamoDB từ private subnet không qua internet, rẻ nhất → Gateway Endpoint.",
      "Kết nối hàng chục VPC với nhau và với on-premises → Transit Gateway.",
      "Nhiều account trong AWS Organizations, cùng Region, cần EC2 giao tiếp private với chi phí <b>rẻ nhất</b> → VPC Sharing qua RAM (không phải Transit Gateway).",
      "Chia sẻ một service cho VPC khác mà không mở toàn bộ mạng → PrivateLink (NLB + Interface Endpoint).",
      "SSH vào EC2 private mà không mở port 22 → SSM Session Manager.",
      "Đề hỏi \"VPC options\" để private hosted zone hoạt động → bật <b>DNS hostnames</b> + <b>DNS resolution</b>."
    ],
    compare: [
      ["Security Group vs NACL", "SG: stateful, mức instance, chỉ Allow. NACL: stateless, mức subnet, Allow + Deny."],
      ["NAT Gateway vs NAT Instance", "NAT Gateway được quản lý, tự scale, HA trong AZ. NAT Instance tự quản lý (cách cũ)."],
      ["VPC Sharing vs Transit Gateway", "VPC Sharing: một VPC chung, không tốn phí, chỉ cùng Region và cùng Organizations. Transit Gateway: nối nhiều VPC riêng biệt, có bắc cầu, nối được on-premises, nhưng tính phí theo giờ và theo GB."]
    ]
  },
  {
    id: "hybrid-network",
    name: "Site-to-Site VPN & Direct Connect",
    fullName: "AWS Site-to-Site VPN / AWS Direct Connect",
    category: "Networking",
    priority: 3,
    summary: "Kết nối mạng on-premises với AWS: qua internet có mã hóa (VPN) hoặc qua đường truyền riêng (Direct Connect).",
    keyPoints: [
      {
        label: "VPN hay Direct Connect",
        columns: ["Tiêu chí", "Site-to-Site VPN", "Direct Connect (DX)"],
        rows: [
          ["Đường truyền", "Qua internet", "Đường vật lý riêng"],
          ["Thời gian thiết lập", "Vài phút đến vài giờ", "<b>Vài tuần trở lên</b>"],
          ["Độ ổn định", "Băng thông và độ trễ thay đổi theo internet", "Ổn định, băng thông cao"],
          ["Mã hóa", "Có sẵn (IPsec)", "<b>Mặc định không mã hóa</b>"],
          ["Chi phí", "Thấp", "Cao, nhưng phí truyền dữ liệu ra rẻ hơn internet"],
          ["Dùng khi", "Cần ngay, ngân sách thấp, làm đường dự phòng", "Truyền dữ liệu lớn thường xuyên, cần độ trễ ổn định"]
        ]
      },
      {
        label: "Thành phần của VPN",
        columns: ["Thành phần", "Nằm ở đâu", "Vai trò"],
        rows: [
          ["Virtual Private Gateway (VGW)", "Phía AWS, gắn vào <b>một VPC</b>", "Đầu nhận kết nối của VPC."],
          ["Transit Gateway", "Phía AWS", "Thay VGW khi cần nối on-premises với <b>nhiều VPC</b>."],
          ["Customer Gateway (CGW)", "Khai báo trên AWS, đại diện cho thiết bị phía bạn", "Chứa thông tin router/firewall on-premises, ví dụ địa chỉ IP public."]
        ]
      },
      {
        label: "Loại kết nối DX",
        columns: ["Loại", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["Dedicated", "Cổng vật lý dành riêng cho bạn: 1, 10, 100 hoặc 400 Gbps.", "Cần băng thông lớn hoặc cần MACsec.", "Đặt qua AWS."],
          ["Hosted", "Đối tác của AWS chia cho bạn một phần đường truyền: từ 50 Mbps đến 25 Gbps.", "Chỉ cần băng thông nhỏ, hoặc muốn đối tác lo phần kết nối.", "Đặt qua đối tác. Không hỗ trợ MACsec."]
        ]
      },
      "<b>Mã hóa trên DX:</b> chạy <b>VPN qua DX</b> (IPsec, dùng được với mọi loại kết nối) hoặc <b>MACsec</b> (tốc độ cao, chỉ có ở Dedicated từ 10 Gbps trở lên, tại một số location).",
      "<b>Direct Connect Gateway:</b> một kết nối DX tới nhiều VPC ở nhiều region.",
      "HA cho DX: 2 kết nối DX ở 2 location khác nhau, hoặc dùng <b>VPN làm đường dự phòng</b>.",
      "<b>VPN CloudHub:</b> nối nhiều văn phòng với nhau qua VGW.",
      "<b>Client VPN:</b> cho người dùng cá nhân kết nối vào VPC."
    ],
    examTips: [
      "Cần kết nối on-premises với AWS ngay hôm nay → Site-to-Site VPN.",
      "Cần băng thông ổn định lâu dài → Direct Connect.",
      "DX đang dùng, cần đường dự phòng rẻ → Site-to-Site VPN backup.",
      "Dữ liệu qua DX phải được mã hóa → VPN over DX.",
      "Một DX dùng cho nhiều VPC ở nhiều region → Direct Connect Gateway.",
      "Nối on-premises với nhiều VPC qua một kết nối VPN → Transit Gateway."
    ],
    compare: []
  },
  {
    id: "elb",
    name: "Elastic Load Balancing",
    fullName: "ALB / NLB / GWLB",
    category: "Networking",
    priority: 3,
    summary: "Phân phối traffic tới nhiều target, kiểm tra health, trải trên nhiều AZ.",
    keyPoints: [
      {
        label: "Loại load balancer",
        note: "HTTP/HTTPS thì ALB. TCP/UDP hoặc cần IP tĩnh thì NLB. Đưa traffic qua firewall thì GWLB.",
        columns: ["Loại", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["ALB (Layer 7)", "Hiểu HTTP/HTTPS/WebSocket. Routing theo path, host, header, query string. Target là EC2, IP, Lambda, container.", "Web, API, microservices.", "Gắn được WAF và đăng nhập qua Cognito. <b>Không có IP tĩnh</b>, chỉ có tên DNS."],
          ["NLB (Layer 4)", "Chuyển TCP/UDP/TLS, chịu hàng triệu request/giây, độ trễ rất thấp.", "Game, IoT, giao thức không phải HTTP; đối tác cần whitelist IP.", "<b>IP tĩnh mỗi AZ</b> (gắn được Elastic IP). Dùng để tạo dịch vụ PrivateLink. Không routing theo URL."],
          ["GWLB (Layer 3)", "Đưa mọi gói tin qua nhóm thiết bị bảo mật rồi trả về đường cũ, dùng giao thức GENEVE.", "Firewall, IDS/IPS của bên thứ ba.", "Không phải để chia tải cho ứng dụng."]
        ]
      },
      "<b>Sticky sessions:</b> giữ một người dùng ở cùng một target (ALB dùng cookie). Cần khi session lưu ngay trên máy chủ. Nhược điểm: tải dễ bị lệch, và target hỏng là mất session. Cách tốt hơn là lưu session ở ElastiCache hoặc DynamoDB.",
      "<b>SSL/TLS termination:</b> load balancer giải mã HTTPS thay cho máy chủ, dùng chứng chỉ từ ACM.",
      "<b>SNI:</b> cho phép nhiều chứng chỉ trên cùng một listener, nên một ALB/NLB phục vụ được nhiều tên miền HTTPS.",
      "<b>Connection draining</b> (tên mới: deregistration delay): khi gỡ một target, load balancer ngừng gửi request mới nhưng chờ request đang chạy hoàn tất (mặc định 300 giây). Request ngắn thì giảm xuống để deploy và scale in nhanh hơn.",
      "<b>Cross-zone load balancing:</b> chia đều traffic cho mọi target ở tất cả AZ, thay vì chia đều theo AZ trước. Cần khi số target giữa các AZ lệch nhau. ALB luôn bật ở mức load balancer (tắt được ở từng target group); NLB/GWLB tắt mặc định."
    ],
    examTips: [
      "Routing theo URL path (/api, /images) hoặc hostname → ALB.",
      "Cần IP tĩnh hoặc traffic TCP/UDP hiệu năng rất cao → NLB.",
      "Kiểm tra toàn bộ traffic bằng firewall appliance bên thứ ba → GWLB.",
      "Giao thức không phải HTTP (game UDP...) → NLB.",
      "Request đang xử lý bị ngắt khi ASG scale in → kiểm tra deregistration delay.",
      "Các AZ có số instance khác nhau nên tải bị lệch → bật cross-zone load balancing.",
      "EC2 chỉ nhận traffic từ ALB → inbound rule của Security Group trên EC2 lấy <b>Security Group của ALB</b> làm source. Không dùng IP của ALB, vì IP có thể thay đổi."
    ],
    compare: [
      ["Global Accelerator", "Cung cấp IP anycast toàn cầu, đặt phía trước ALB/NLB ở nhiều region."]
    ]
  },
  {
    id: "route53",
    name: "Route 53",
    fullName: "Amazon Route 53",
    category: "Networking",
    priority: 3,
    summary: "DNS được quản lý, có health check và nhiều chính sách routing.",
    keyPoints: [
      "<b>Record:</b> A, AAAA, CNAME, <b>Alias</b>. Alias trỏ tới tài nguyên AWS (ELB, CloudFront, S3 website...), miễn phí truy vấn và dùng được ở <b>zone apex</b> (example.com); CNAME thì không.",
      {
        label: "Routing policies",
        note: "Hỏi: đề muốn chọn đích theo tỷ lệ, theo tốc độ, theo vị trí, hay theo tình trạng sống/chết?",
        columns: ["Chính sách", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["Simple", "Trả về một hoặc nhiều giá trị, không có điều kiện.", "Chỉ có một tài nguyên.", "Không gắn được health check."],
          ["Weighted", "Chia traffic theo trọng số (ví dụ 90/10).", "Canary, blue/green, A/B test.", "Chia theo tỷ lệ, không quan tâm người dùng ở đâu."],
          ["Latency", "Chọn region có độ trễ mạng thấp nhất với người dùng.", "Ứng dụng nhiều region, ưu tiên tốc độ.", "Dựa trên độ trễ đo được, không phải khoảng cách: region gần nhất chưa chắc nhanh nhất."],
          ["Failover", "Trả về primary; health check báo lỗi thì chuyển sang secondary.", "DR active-passive.", "Primary bắt buộc có health check."],
          ["Geolocation", "Chọn theo <b>người dùng ở đâu</b> (châu lục, quốc gia, bang của Mỹ).", "Nội dung theo ngôn ngữ, giới hạn theo luật từng nước.", "Luật cứng theo lãnh thổ. Nên có bản ghi Default cho vị trí không xác định."],
          ["Geoproximity", "Chọn theo <b>khoảng cách</b> giữa người dùng và tài nguyên; chỉnh <b>bias</b> để mở rộng hoặc thu hẹp vùng phục vụ.", "Muốn dồn thêm traffic sang một region.", "Đề nhắc tới \"bias\" hoặc \"shift traffic\" giữa các vùng thì chọn loại này."],
          ["Multivalue answer", "Trả về tối đa 8 giá trị còn khỏe, chọn ngẫu nhiên.", "Phân tải đơn giản ở mức DNS.", "Khác Simple ở chỗ có health check. Không thay thế được ELB."],
          ["IP-based", "Chọn theo dải IP (CIDR) của người dùng do bạn khai báo.", "Biết trước dải IP, ví dụ đưa khách của một nhà mạng tới endpoint riêng.", "Dựa trên danh sách IP của bạn, không phải vị trí AWS suy ra."]
        ]
      },
      "<b>Health checks</b> kết hợp với Failover routing; có thể theo dõi CloudWatch alarm.",
      {
        label: "Public hosted zone vs Private hosted zone",
        note: "Hỏi: ai cần phân giải tên này, người dùng Internet hay chỉ tài nguyên trong VPC?",
        columns: ["Tiêu chí", "Public hosted zone", "Private hosted zone"],
        rows: [
          ["Ai phân giải được", "Mọi người trên <b>Internet</b>", "Chỉ tài nguyên trong các <b>VPC đã associate</b> với zone"],
          ["Dùng để", "Domain công khai: www.example.com → ALB/CloudFront", "Tên nội bộ: db.internal.example.com → IP private của RDS/EC2"],
          ["Domain", "Phải sở hữu domain, trỏ NS record của registrar về Route 53", "Không cần đăng ký, đặt tên tùy ý (corp.local)"],
          ["Query đi qua", "DNS công cộng, delegation bằng NS record", "<b>Route 53 Resolver</b> trong VPC (địa chỉ VPC CIDR +2 hoặc 169.254.169.253)"],
          ["Điều kiện VPC", "Không có", "VPC phải bật <b>enableDnsSupport</b> (DNS resolution) <b>và</b> <b>enableDnsHostnames</b> (DNS hostnames)"],
          ["Từ on-premises", "Có sẵn qua Internet", "Cần <b>Resolver Inbound Endpoint</b>"],
          ["Cross-account", "Không áp dụng", "Associate được với VPC ở account khác (CLI/API, cần authorization từ account sở hữu zone)"]
        ]
      },
      "<b>Split-view DNS:</b> tạo cả public và private hosted zone cho <b>cùng một domain</b>. Query từ trong VPC dùng private zone, từ Internet dùng public zone. Trùng namespace là <b>hợp lệ</b>, không phải lỗi.",
      "NS và SOA record được Route 53 <b>tạo tự động</b> khi tạo hosted zone. Với private hosted zone, NS record không ảnh hưởng tới việc phân giải.",
      "<b>Route 53 Resolver endpoints</b> phân giải DNS hybrid giữa on-premises và VPC: <b>Inbound</b> (on-prem → hỏi DNS của VPC) · <b>Outbound</b> + <b>Resolver rule</b> (VPC → chuyển query về DNS on-prem).",
      "Nếu một <b>Resolver forwarding rule</b> và một private hosted zone cùng một domain, <b>Resolver rule được ưu tiên</b>: query bị chuyển về on-premises thay vì dùng private zone."
    ],
    examTips: [
      "Trỏ domain gốc (example.com) tới ALB → Alias record.",
      "Chia dần 10% traffic sang phiên bản mới → Weighted.",
      "Nội dung khác nhau theo quốc gia hoặc yêu cầu pháp lý → Geolocation.",
      "Người dùng toàn cầu tới region có độ trễ thấp nhất → Latency-based.",
      "DR active-passive → Failover routing + health check.",
      "Chuyển bớt người dùng từ region này sang region lân cận bằng cách chỉnh vùng phục vụ → Geoproximity với bias.",
      "Trả về nhiều IP và tự loại IP bị lỗi mà không dùng ELB → Multivalue answer.",
      "Private hosted zone đã associate với VPC nhưng DNS query không resolve → bật <b>enableDnsHostnames</b> + <b>enableDnsSupport</b> trên VPC.",
      "Cùng domain, người trong VPC nhận IP private, người ngoài Internet nhận IP public → <b>split-view DNS</b> (public + private hosted zone cùng tên).",
      "Server on-premises cần phân giải tên trong private hosted zone → <b>Resolver Inbound Endpoint</b>. Ngược lại, EC2 cần phân giải tên on-prem → <b>Outbound Endpoint + Resolver rule</b>."
    ],
    compare: [
      ["Public vs Private hosted zone", "Public: phân giải từ Internet, cần sở hữu domain. Private: chỉ trong VPC đã associate, cần bật DNS hostnames + DNS resolution trên VPC."],
      ["Global Accelerator", "Failover nhanh hơn vì không phụ thuộc cache DNS (TTL)."]
    ]
  },
  {
    id: "cloudfront",
    name: "CloudFront & Global Accelerator",
    fullName: "Amazon CloudFront / AWS Global Accelerator",
    category: "Networking",
    priority: 3,
    summary: "Tăng tốc cho người dùng toàn cầu qua mạng edge của AWS: CloudFront cache nội dung; Global Accelerator tối ưu đường đi mạng.",
    keyPoints: [
      "<b>CloudFront:</b> CDN cache nội dung tại edge location. Origin là S3, ALB, EC2, hoặc HTTP server bất kỳ.",
      "Bảo vệ origin S3 bằng <b>Origin Access Control (OAC)</b>.",
      {
        label: "Nội dung riêng tư",
        note: "Chỉ người được ứng dụng cấp quyền mới xem được, có thời hạn.",
        columns: ["Cách", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["Signed URL", "Quyền truy cập nằm trong chính URL.", "Cho tải <b>một file</b>, hoặc client không hỗ trợ cookie.", "Mỗi file một URL."],
          ["Signed Cookies", "Quyền truy cập nằm trong cookie, URL giữ nguyên.", "Cho xem <b>nhiều file</b>: cả khu vực thành viên, video HLS gồm nhiều đoạn.", "Không phải đổi URL hiện có."],
          ["S3 Pre-signed URL", "URL do S3 ký, truy cập thẳng vào bucket.", "Upload/download tạm thời, không cần CDN.", "<b>Không đi qua CloudFront</b>: không có cache. Bucket chỉ cho phép CloudFront (OAC) thì dùng Signed URL/Cookies."]
        ]
      },
      "<b>Geo restriction</b> chặn hoặc cho phép theo quốc gia. Tích hợp WAF và Shield.",
      {
        label: "Chạy code tại edge",
        columns: ["Loại", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["CloudFront Functions", "JavaScript, chạy dưới 1 mili giây, chịu được hàng triệu request/giây. Chỉ chạy ở viewer request/response.", "Sửa header, redirect, viết lại URL, kiểm tra token đơn giản.", "Rẻ hơn. Không đọc được body, không gọi tự do ra dịch vụ bên ngoài."],
          ["Lambda@Edge", "Node.js hoặc Python, chạy lâu hơn (tính bằng giây). Chạy ở cả viewer và <b>origin</b> request/response.", "Gọi dịch vụ khác (DynamoDB, API), đọc body, đổi kích thước ảnh, chọn origin theo logic phức tạp.", "Mạnh hơn nhưng đắt và chậm hơn. Chạy được ở bước origin, tức là chỉ khi cache miss."]
        ]
      },
      "<b>Global Accelerator:</b> 2 <b>IP anycast tĩnh</b>, đưa traffic vào mạng AWS sớm nhất; hỗ trợ TCP/UDP; failover giữa các region rất nhanh; không cache."
    ],
    examTips: [
      "Nội dung tĩnh/động cho người dùng toàn cầu, giảm tải origin → CloudFront.",
      "Ứng dụng TCP/UDP (game, VoIP) toàn cầu hoặc cần IP tĩnh cố định cho whitelist → Global Accelerator.",
      "Video trả phí chỉ cho người dùng đăng nhập → CloudFront Signed URL/Cookies.",
      "Chặn truy cập từ một số quốc gia → CloudFront geo restriction (hoặc WAF).",
      "Cấp quyền xem nhiều file riêng tư mà không đổi URL → Signed Cookies.",
      "Sửa header hoặc redirect cho lượng request rất lớn với chi phí thấp nhất → CloudFront Functions."
    ],
    compare: [
      ["CloudFront vs Global Accelerator", "CloudFront: HTTP, có cache. Global Accelerator: TCP/UDP, không cache, IP tĩnh, failover nhanh."]
    ]
  },
  {
    id: "apigw",
    name: "API Gateway",
    fullName: "Amazon API Gateway",
    category: "Networking",
    priority: 2,
    summary: "Tạo, bảo vệ và quản lý API được host hoàn toàn bởi AWS; thường đi cùng Lambda.",
    keyPoints: [
      {
        label: "Loại API",
        columns: ["Loại", "Đặc điểm", "Dùng khi", "Phân biệt"],
        rows: [
          ["REST API", "Đầy đủ tính năng: API key, usage plan, caching, WAF, biến đổi request/response, private endpoint.", "Cần quản lý API cho nhiều khách hàng, hoặc cần một trong các tính năng bên trái.", "Đắt hơn HTTP API."],
          ["HTTP API", "Bản gọn, chủ yếu chuyển request tới Lambda hoặc HTTP backend. Có sẵn xác thực JWT.", "API đơn giản, ưu tiên chi phí thấp và độ trễ thấp.", "<b>Không có</b> API key, usage plan, caching, WAF."],
          ["WebSocket API", "Giữ kết nối hai chiều, server chủ động gửi được cho client.", "Chat, thông báo, dashboard thời gian thực.", "REST và HTTP API chỉ trả lời khi client hỏi."]
        ]
      },
      {
        label: "Endpoint type",
        columns: ["Loại", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["Edge-optimized", "Request vào edge location gần nhất rồi đi qua mạng AWS tới region.", "Người dùng ở khắp thế giới.", "Mặc định của REST API. API vẫn chỉ nằm ở một region, và không cache tại edge."],
          ["Regional", "Request đi thẳng tới region.", "Người dùng cùng region, hoặc muốn tự đặt CloudFront phía trước.", "Tự quản lý được CloudFront (cache, WAF)."],
          ["Private", "Chỉ gọi được từ trong VPC, qua Interface VPC Endpoint.", "API nội bộ.", "Không truy cập được từ internet."]
        ]
      },
      "<b>Throttling:</b> giới hạn số request mỗi giây để bảo vệ backend. Vượt mức thì trả lỗi 429.",
      "<b>Usage plans + API keys:</b> đặt giới hạn tốc độ và hạn mức riêng cho từng khách hàng. API key chỉ để nhận diện khách hàng, <b>không phải cơ chế xác thực</b>.",
      "<b>Caching:</b> lưu response trong một khoảng thời gian (mặc định 300 giây) để đỡ gọi backend. Có phí theo dung lượng cache.",
      {
        label: "Xác thực",
        columns: ["Cách", "Cách hoạt động", "Dùng khi"],
        rows: [
          ["IAM", "Client ký request bằng credential AWS.", "Dịch vụ hoặc account AWS gọi lẫn nhau."],
          ["Cognito User Pools", "Client gửi JWT nhận được sau khi đăng nhập Cognito.", "Người dùng của ứng dụng web/mobile."],
          ["Lambda authorizer", "Lambda của bạn tự kiểm tra token hoặc header.", "Đã có hệ thống đăng nhập riêng, hoặc logic phân quyền đặc biệt."]
        ]
      },
      "Tích hợp trực tiếp với Lambda, HTTP backend, và các dịch vụ AWS (ví dụ ghi vào SQS, Kinesis).",
      "Timeout tích hợp mặc định 29 giây (hiện nay: REST API loại Regional/Private có thể xin tăng quá 29 giây)."
    ],
    examTips: [
      "API serverless → API Gateway + Lambda.",
      "Giới hạn số request cho từng khách hàng → Usage plans + API keys.",
      "Giảm tải backend cho request lặp lại → bật caching ở API Gateway.",
      "Xác thực người dùng ứng dụng mobile → Cognito User Pools authorizer.",
      "API đơn giản gọi Lambda, cần chi phí thấp nhất → HTTP API.",
      "Ứng dụng chat hoặc cập nhật thời gian thực hai chiều → WebSocket API.",
      "API chỉ cho phép gọi từ trong VPC → Private endpoint."
    ],
    compare: [
      ["ALB", "Cũng gọi được Lambda và routing theo path, nhưng không có API key, hạn mức theo khách hàng hay caching."],
      ["AppSync", "API kiểu GraphQL: client tự chọn trường dữ liệu cần lấy, có sẵn cập nhật thời gian thực."]
    ]
  },

  // ───────────── SECURITY ─────────────
  {
    id: "iam",
    name: "IAM & Organizations",
    fullName: "AWS Identity and Access Management / AWS Organizations",
    category: "Security",
    priority: 3,
    summary: "Quản lý danh tính và phân quyền. Domain bảo mật chiếm 30% đề thi.",
    keyPoints: [
      "<b>User, Group, Role, Policy</b>. Policy là JSON gồm Effect, Action, Resource, Condition.",
      "Thứ tự ưu tiên: <b>Explicit Deny</b> > Explicit Allow > Implicit Deny (mặc định). Explicit Deny luôn thắng.",
      "<b>Role</b> cấp credential tạm thời (STS) cho dịch vụ AWS, cross-account và federation.",
      "<b>Nguyên tắc least privilege.</b> Bật MFA, không dùng root account cho công việc hằng ngày.",
      "<b>Permission Boundary:</b> giới hạn quyền tối đa của một user/role.",
      "<b>Organizations:</b> quản lý nhiều account, consolidated billing, gom theo OU.",
      "<b>SCP (Service Control Policy):</b> giới hạn quyền tối đa cho cả account hoặc OU (áp dụng cả root user của account thành viên); SCP không tự cấp quyền.",
      "<b>IAM Identity Center</b> (trước đây là AWS SSO): đăng nhập một lần cho nhiều account, tích hợp AD hoặc IdP bên ngoài.",
      "<b>Control Tower:</b> thiết lập môi trường multi-account theo best practice (landing zone, guardrails).",
      "<b>Resource Access Manager (RAM):</b> chia sẻ tài nguyên (subnet, Transit Gateway...) giữa các account."
    ],
    examTips: [
      "Cấm mọi account trong OU dùng một region hoặc dịch vụ → SCP.",
      "Cho account B truy cập tài nguyên account A → cross-account IAM Role (hoặc resource-based policy).",
      "Nhân viên đăng nhập bằng tài khoản Active Directory của công ty → IAM Identity Center hoặc federation SAML.",
      "Tạo và quản lý nhiều account theo chuẩn, ít công sức → Control Tower.",
      "Dev được tạo role nhưng không được vượt quá quyền nhất định → Permission Boundary."
    ],
    compare: [
      ["Cognito", "Danh tính cho người dùng cuối của ứng dụng, không phải nhân viên quản trị AWS."]
    ]
  },
  {
    id: "kms",
    name: "KMS, CloudHSM & Secrets",
    fullName: "AWS KMS / AWS CloudHSM / Secrets Manager / SSM Parameter Store / ACM",
    category: "Security",
    priority: 3,
    summary: "Quản lý khóa mã hóa, secret và chứng chỉ SSL/TLS.",
    keyPoints: [
      "<b>KMS:</b> tạo và quản lý key mã hóa, tích hợp với hầu hết dịch vụ AWS. Key không rời khỏi KMS ở dạng chưa mã hóa; ứng dụng gọi API để mã hóa/giải mã.",
      {
        label: "Loại KMS key",
        note: "Điểm khác nhau chính: bạn kiểm soát được bao nhiêu.",
        columns: ["Loại", "Ai quản lý", "Dùng khi", "Phân biệt"],
        rows: [
          ["Customer managed key", "Bạn tạo và toàn quyền: key policy, bật/tắt, xóa, rotation (tùy chọn, mặc định mỗi năm).", "Cần tự phân quyền, chia sẻ cho account khác, kiểm soát rotation.", "Có phí hằng tháng cho mỗi key. Dùng key được ghi vào CloudTrail."],
          ["AWS managed key", "Dịch vụ AWS tạo trong account của bạn (tên dạng aws/s3, aws/ebs). Tự rotation mỗi năm.", "Muốn mã hóa bằng KMS và xem được log, không cần tự quản lý.", "Không sửa được key policy nên <b>không chia sẻ cross-account</b>. Không phí hằng tháng, vẫn ghi vào CloudTrail."],
          ["AWS owned key", "AWS sở hữu, dùng chung cho nhiều khách hàng, không nằm trong account của bạn.", "Chỉ cần dữ liệu được mã hóa, không có yêu cầu về key.", "Miễn phí, nhưng <b>không xem và không audit được</b> trong CloudTrail."]
        ]
      },
      "<b>Envelope encryption:</b> KMS mã hóa data key; data key mã hóa dữ liệu (cho dữ liệu lớn hơn 4 KB).",
      "<b>Multi-Region Keys:</b> cùng key material ở nhiều region.",
      "KMS key gắn với một region; copy snapshot mã hóa sang region khác thì phải mã hóa lại bằng key ở region đích. AWS managed key (aws/ebs, aws/rds...) cũng là key <b>riêng của từng region</b>, chỉ trùng tên, không dùng chung toàn cầu.",
      "<b>CloudHSM:</b> HSM chuyên dụng single-tenant, <b>bạn tự quản lý key</b> hoàn toàn, chuẩn FIPS 140-2 Level 3 (hiện nay: loại HSM mới đạt FIPS 140-3 Level 3).",
      "<b>Secrets Manager:</b> lưu secret với <b>tự động rotation</b> (tích hợp sẵn với RDS), có phí.",
      "<b>SSM Parameter Store:</b> lưu config và secret, tier Standard miễn phí, không có rotation tự động sẵn.",
      "<b>ACM:</b> cấp và tự gia hạn chứng chỉ SSL/TLS cho ELB, CloudFront, API Gateway (chứng chỉ cho CloudFront phải tạo ở us-east-1)."
    ],
    examTips: [
      "Tự động rotation mật khẩu database → Secrets Manager.",
      "Lưu config đơn giản, rẻ → Parameter Store.",
      "Yêu cầu tuân thủ: key do khách hàng kiểm soát hoàn toàn, single-tenant HSM → CloudHSM.",
      "Cần audit ai đã dùng key → KMS customer managed key + CloudTrail.",
      "HTTPS cho ALB với chứng chỉ tự gia hạn → ACM.",
      "Chia sẻ snapshot mã hóa cho account khác → mã hóa bằng customer managed key và cấp quyền trong key policy."
    ],
    compare: []
  },
  {
    id: "security-services",
    name: "WAF, Shield, GuardDuty...",
    fullName: "AWS WAF / Shield / GuardDuty / Inspector / Macie / Security Hub / Security Lake / Detective / Network Firewall / Firewall Manager",
    category: "Security",
    priority: 3,
    summary: "Nhóm dịch vụ bảo vệ và phát hiện mối đe dọa. Đề hay hỏi \"dùng dịch vụ nào\" nên cần nhớ rõ chức năng của từng cái.",
    keyPoints: [
      "<b>WAF:</b> firewall tầng 7, chặn SQL injection, XSS, rate-based rule, chặn IP/quốc gia. Gắn vào ALB, CloudFront, API Gateway, AppSync, Cognito.",
      "<b>Shield Standard:</b> miễn phí, chống DDoS tầng 3/4. <b>Shield Advanced:</b> có phí, có đội phản ứng DDoS (SRT), bảo vệ chi phí khi bị scale do tấn công.",
      "<b>GuardDuty:</b> phát hiện mối đe dọa bằng ML từ CloudTrail, VPC Flow Logs, DNS logs (ví dụ đào crypto, truy cập bất thường).",
      "<b>Inspector:</b> quét lỗ hổng (CVE) cho EC2, image trong ECR, Lambda.",
      "<b>Macie:</b> phát hiện dữ liệu nhạy cảm (PII) trong S3.",
      "<b>Security Hub:</b> tổng hợp findings từ nhiều dịch vụ bảo mật, kiểm tra theo chuẩn.",
      "<b>Security Lake:</b> data lake bảo mật được quản lý hoàn toàn. Tự thu thập log từ dịch vụ AWS (CloudTrail, VPC Flow Logs, Route 53 Resolver, Security Hub, EKS audit logs...) và từ nguồn <b>third-party</b>, trên nhiều account (qua Organizations) và nhiều Region. Tự chuẩn hóa sang <b>OCSF</b>, lưu dạng Parquet trong S3. Công cụ khác (Athena, OpenSearch, SIEM) truy cập dữ liệu qua <b>subscriber</b>.",
      {
        label: "Phân biệt Security Lake, Security Hub, GuardDuty",
        columns: ["Dịch vụ", "Vai trò", "Dữ liệu"],
        rows: [
          ["Security Lake", "<b>Lưu trữ tập trung</b> log bảo mật", "Raw log từ AWS + third-party, chuẩn OCSF, lưu dài hạn trong S3"],
          ["Security Hub", "<b>Tổng hợp findings</b>, kiểm tra compliance", "Findings từ GuardDuty, Inspector, Macie..."],
          ["GuardDuty", "<b>Phát hiện</b> mối đe dọa", "Phân tích CloudTrail, VPC Flow Logs, DNS logs để sinh findings"]
        ]
      },
      "<b>Detective:</b> điều tra, phân tích nguyên nhân gốc của sự cố bảo mật.",
      "<b>Network Firewall:</b> firewall được quản lý, bảo vệ <b>cả VPC</b>. Kiểm tra traffic ra vào từ tầng 3 đến tầng 7, lọc theo tên miền, có chức năng phát hiện và ngăn xâm nhập (IPS).",
      {
        label: "Chọn lớp firewall",
        columns: ["Lớp", "Bảo vệ ở đâu", "Làm được gì"],
        rows: [
          ["Security Group", "Instance/ENI", "Chỉ cho phép theo IP, port, hoặc Security Group khác. Stateful."],
          ["NACL", "Subnet", "Cho phép hoặc chặn theo IP, port. Stateless."],
          ["WAF", "ALB, CloudFront, API Gateway...", "Lọc nội dung <b>HTTP</b>: SQL injection, XSS."],
          ["Network Firewall", "Cả VPC", "Lọc mọi giao thức, theo tên miền, có IPS."],
          ["GWLB", "Đường đi của traffic", "Đưa traffic qua firewall của <b>bên thứ ba</b>."]
        ]
      },
      "<b>Firewall Manager:</b> quản lý tập trung rule WAF, Shield, Security Group, Network Firewall trên nhiều account."
    ],
    examTips: [
      "Chặn SQL injection, XSS → WAF.",
      "Chặn IP gửi quá nhiều request → WAF rate-based rule.",
      "Bảo vệ DDoS nâng cao kèm hỗ trợ 24/7 → Shield Advanced.",
      "Tìm thông tin thẻ tín dụng hoặc PII trong S3 → Macie.",
      "Phát hiện hoạt động bất thường trong account → GuardDuty.",
      "Quét lỗ hổng phần mềm trên EC2 → Inspector.",
      "Tập trung log bảo mật từ nhiều account và nguồn third-party, chuẩn hóa dữ liệu, ít công phát triển nhất → Security Lake (không phải Lake Formation + Glue hay Lambda tự viết).",
      "Áp rule WAF thống nhất cho mọi account trong Organization → Firewall Manager.",
      "Chỉ cho instance trong VPC truy cập ra một số tên miền nhất định → Network Firewall."
    ],
    compare: []
  },
  {
    id: "cognito",
    name: "Cognito",
    fullName: "Amazon Cognito",
    category: "Security",
    priority: 2,
    summary: "Quản lý danh tính người dùng cuối cho ứng dụng web và mobile.",
    keyPoints: [
      "<b>User Pools:</b> đăng ký và đăng nhập, MFA, đăng nhập bằng mạng xã hội (Google, Facebook) hoặc SAML; trả về JWT token. Tích hợp với ALB và API Gateway.",
      "<b>Identity Pools:</b> đổi danh tính (từ User Pool, mạng xã hội, hoặc khách ẩn danh) lấy <b>credential AWS tạm thời</b> để truy cập trực tiếp S3, DynamoDB..."
    ],
    examTips: [
      "Ứng dụng mobile cần đăng nhập người dùng → Cognito User Pools.",
      "Người dùng mobile upload trực tiếp lên S3 với quyền hạn chế → Cognito Identity Pools.",
      "Hàng triệu người dùng của ứng dụng → Cognito, không tạo IAM user."
    ],
    compare: [
      ["IAM", "Cho nhân viên và dịch vụ trong tổ chức, không dành cho người dùng cuối."]
    ]
  },

  // ───────────── INTEGRATION ─────────────
  {
    id: "sqs",
    name: "SQS",
    fullName: "Amazon Simple Queue Service",
    category: "Integration",
    priority: 3,
    summary: "Hàng đợi message, dùng để tách rời (decouple) các thành phần và hấp thụ tải tăng đột biến.",
    keyPoints: [
      "<b>Standard:</b> throughput gần như không giới hạn, giao <b>ít nhất một lần</b> (có thể trùng), thứ tự không đảm bảo.",
      "<b>FIFO:</b> đảm bảo thứ tự, xử lý <b>đúng một lần</b>; tên kết thúc bằng .fifo; throughput giới hạn hơn (300 msg/s, 3.000 msg/s khi batch; chế độ high throughput cao hơn).",
      "<b>Visibility timeout:</b> thời gian message bị ẩn khi đang xử lý (mặc định 30 giây).",
      "Lưu message 1 phút đến <b>14 ngày</b> (mặc định 4 ngày).",
      "<b>Dead Letter Queue (DLQ):</b> chứa message xử lý thất bại nhiều lần.",
      "<b>Long polling</b> giảm số lần gọi API rỗng và giảm chi phí.",
      "<b>Delay queue</b> trì hoãn việc giao message.",
      "<b>Temporary queues:</b> hàng đợi tạm cho mô hình <b>request-response</b>, tạo qua Temporary Queue Client (thư viện Java); nhiều virtual queue dùng chung một queue thật nên ít gọi API, giảm chi phí.",
      "Consumer (EC2/ASG/Lambda) kéo message về (pull)."
    ],
    examTips: [
      "Tách rời frontend và backend, tránh mất request khi tải đột biến → SQS.",
      "Đơn hàng phải được xử lý đúng thứ tự, không trùng → SQS FIFO.",
      "Message xử lý lỗi liên tục → DLQ.",
      "Message bị xử lý 2 lần do xử lý lâu → tăng visibility timeout.",
      "Request-response qua SQS, cần tiết kiệm chi phí và ít công phát triển → temporary queues (Temporary Queue Client).",
      "Scale worker theo độ dài hàng đợi → ASG Target Tracking theo backlog per instance (ApproximateNumberOfMessagesVisible / số instance)."
    ],
    compare: [
      ["Amazon MQ", "Giữ nguyên giao thức cũ (JMS, AMQP, MQTT) khi chuyển ứng dụng có sẵn. SQS cho ứng dụng mới."],
      ["SNS", "Pub/sub đẩy (push) tới nhiều subscriber, không lưu message."],
      ["Kinesis", "Stream dữ liệu real-time, nhiều consumer đọc lại được, giữ thứ tự theo shard."]
    ]
  },
  {
    id: "sns-eventbridge",
    name: "SNS & EventBridge",
    fullName: "Amazon Simple Notification Service / Amazon EventBridge",
    category: "Integration",
    priority: 3,
    summary: "Phát sự kiện tới nhiều nơi nhận: SNS là pub/sub đơn giản; EventBridge là event bus có rule lọc nâng cao.",
    keyPoints: [
      "<b>SNS:</b> pub/sub, một topic đẩy tới nhiều subscriber: SQS, Lambda, HTTP(S), email, SMS, mobile push.",
      "<b>Fan-out pattern:</b> SNS → nhiều SQS queue để mỗi hệ thống xử lý độc lập.",
      "SNS có <b>message filtering</b> và hỗ trợ FIFO topic (kết hợp với SQS FIFO).",
      "<b>EventBridge:</b> event bus nhận sự kiện từ dịch vụ AWS, ứng dụng tùy chỉnh, và <b>SaaS partner</b>; rule lọc theo nội dung sự kiện.",
      "<b>EventBridge Scheduler</b> / scheduled rule: chạy theo cron (thay cho cron trên EC2).",
      "EventBridge có archive và replay sự kiện; schema registry."
    ],
    examTips: [
      "Một sự kiện cần gửi tới nhiều hệ thống xử lý song song → SNS + SQS fan-out.",
      "Chạy Lambda định kỳ mỗi giờ → EventBridge scheduled rule.",
      "Phản ứng khi có sự kiện AWS (EC2 đổi trạng thái...) → EventBridge rule.",
      "Nhận sự kiện từ SaaS bên thứ ba → EventBridge."
    ],
    compare: [
      ["SQS", "Một queue cho consumer kéo về; message được lưu tới khi xử lý xong."]
    ]
  },
  {
    id: "kinesis",
    name: "Kinesis",
    fullName: "Kinesis Data Streams / Amazon Data Firehose / Managed Service for Apache Flink",
    category: "Integration",
    priority: 2,
    summary: "Thu thập và xử lý dữ liệu streaming real-time như clickstream, log, IoT.",
    keyPoints: [
      "<b>Kinesis Data Streams:</b> real-time, chia theo shard (mode provisioned hoặc on-demand), giữ dữ liệu 24 giờ đến 365 ngày, <b>đọc lại (replay)</b> được, nhiều consumer; giữ thứ tự theo partition key.",
      "<b>Amazon Data Firehose</b> (trước là Kinesis Data Firehose): <b>near real-time</b> (có buffer), hoàn toàn managed, nạp dữ liệu vào S3, Redshift, OpenSearch, Splunk...; có thể biến đổi dữ liệu bằng Lambda.",
      "<b>Managed Service for Apache Flink:</b> phân tích stream real-time bằng SQL/Flink.",
      "<b>Kinesis Video Streams:</b> stream video.",
      "<b>Amazon MSK:</b> Apache Kafka được quản lý (lựa chọn thay thế)."
    ],
    examTips: [
      "Nạp dữ liệu stream vào S3/Redshift, ít vận hành nhất → Firehose.",
      "Xử lý real-time với consumer tùy chỉnh, cần đọc lại dữ liệu → Data Streams.",
      "Công ty đang dùng Kafka → Amazon MSK."
    ],
    compare: [
      ["SQS", "Queue giữa các thành phần, mỗi message được một consumer xử lý rồi xóa."]
    ]
  },
  {
    id: "step-functions",
    name: "Step Functions",
    fullName: "AWS Step Functions",
    category: "Integration",
    priority: 1,
    summary: "Điều phối workflow nhiều bước (state machine) trên nhiều dịch vụ AWS.",
    keyPoints: [
      "Định nghĩa workflow bằng Amazon States Language; hỗ trợ nhánh logic, chạy song song, retry, catch lỗi, chờ.",
      {
        label: "Loại workflow",
        note: "Phải chọn khi tạo, sau đó không đổi được.",
        columns: ["Tiêu chí", "Standard", "Express"],
        rows: [
          ["Thời gian chạy tối đa", "1 năm", "5 phút"],
          ["Đảm bảo thực thi", "<b>Exactly-once</b>: mỗi bước chạy đúng một lần (trừ khi bạn cấu hình retry).", "<b>At-least-once</b> (bất đồng bộ): có thể chạy lặp, nên các bước phải idempotent, tức là chạy lại vẫn ra cùng kết quả. Bản đồng bộ là at-most-once."],
          ["Cách tính giá", "Theo số lần chuyển bước (state transition).", "Theo số lần chạy, thời gian chạy và bộ nhớ."],
          ["Chờ callback / người duyệt", "Có", "Không"],
          ["Dùng khi", "Quy trình dài, không được chạy lặp: thanh toán, xử lý đơn hàng, phê duyệt.", "Khối lượng rất lớn và ngắn: dữ liệu IoT, xử lý stream, backend API."]
        ]
      },
      "<b>Chờ người duyệt:</b> workflow dừng và phát ra một <b>task token</b>; khi người duyệt đồng ý, hệ thống gửi token trở lại để chạy tiếp. Chỉ có ở Standard."
    ],
    examTips: [
      "Điều phối nhiều Lambda theo thứ tự, có xử lý lỗi → Step Functions.",
      "Quy trình cần bước phê duyệt thủ công → Step Functions.",
      "Workflow ngắn dưới 5 phút, số lượng rất lớn, chạy lặp cũng không sao → Express workflow.",
      "Workflow thanh toán không được chạy trùng → Standard workflow."
    ],
    compare: []
  },
  {
    id: "amazon-mq",
    name: "Amazon MQ",
    fullName: "Amazon MQ (ActiveMQ / RabbitMQ)",
    category: "Integration",
    priority: 1,
    summary: "Message broker ActiveMQ và RabbitMQ được quản lý. Dùng khi chuyển ứng dụng có sẵn lên AWS mà không muốn viết lại phần messaging.",
    keyPoints: [
      "<b>Vai trò:</b> giữ nguyên giao thức ứng dụng đang dùng (JMS, AMQP, MQTT, STOMP, OpenWire), nên thường chỉ cần đổi địa chỉ kết nối.",
      "<b>Cả queue lẫn topic:</b> một broker làm được cả hai việc, tương đương SQS và SNS.",
      "<b>High availability:</b> ActiveMQ chạy cặp active/standby ở 2 AZ; RabbitMQ chạy cluster nhiều node trên nhiều AZ. Bản single-instance không có HA.",
      "<b>Hạn chế:</b> chạy trên broker có kích thước cố định, phải chọn instance type và trả tiền theo giờ, không scale gần như vô hạn như SQS/SNS."
    ],
    examTips: [
      "Chuyển ứng dụng đang dùng RabbitMQ, ActiveMQ hoặc JMS lên AWS mà không sửa code → Amazon MQ.",
      "Ứng dụng mới, cần hàng đợi ít vận hành, scale lớn → SQS / SNS, không phải Amazon MQ."
    ],
    compare: [
      ["SQS / SNS", "Serverless, scale gần như không giới hạn, nhưng dùng API riêng của AWS nên ứng dụng cũ phải sửa code."],
      ["Amazon MSK", "Apache Kafka được quản lý, cho luồng dữ liệu lớn và đọc lại được. Đề nhắc Kafka thì chọn MSK."]
    ]
  },

  // ───────────── MONITORING & MANAGEMENT ─────────────
  {
    id: "cloudwatch",
    name: "CloudWatch",
    fullName: "Amazon CloudWatch",
    category: "Monitoring & Management",
    priority: 3,
    summary: "Giám sát metrics, logs, alarm và dashboard.",
    keyPoints: [
      "<b>Metrics:</b> EC2 mặc định 5 phút (Detailed Monitoring: 1 phút). <b>RAM và dung lượng ổ đĩa không có sẵn</b>, cần cài <b>CloudWatch Agent</b>.",
      "<b>Alarms:</b> kích hoạt SNS, Auto Scaling, hành động EC2 (stop, terminate, reboot, recover).",
      "<b>CloudWatch Logs:</b> lưu log, metric filter, Logs Insights để truy vấn; export sang S3, stream qua subscription filter.",
      "<b>Custom metrics</b> do ứng dụng tự đẩy lên.",
      "Container Insights, Lambda Insights; Synthetics canary kiểm tra endpoint."
    ],
    examTips: [
      "Giám sát RAM của EC2 → CloudWatch Agent.",
      "Gửi email khi CPU vượt 80% → CloudWatch Alarm + SNS.",
      "Tự phục hồi EC2 khi phần cứng lỗi → Alarm với hành động recover."
    ],
    compare: [
      ["CloudTrail", "Ghi lại ai đã gọi API nào; CloudWatch theo dõi hiệu năng và log."]
    ]
  },
  {
    id: "cloudtrail-config",
    name: "CloudTrail, Config & SSM",
    fullName: "AWS CloudTrail / AWS Config / AWS Systems Manager / Trusted Advisor / AWS CloudFormation",
    category: "Monitoring & Management",
    priority: 2,
    summary: "Audit, kiểm tra tuân thủ cấu hình và quản lý vận hành.",
    keyPoints: [
      "<b>CloudTrail:</b> ghi lại mọi lời gọi API (ai, làm gì, khi nào, từ đâu). Event history 90 ngày; tạo <b>trail</b> để lưu lâu dài vào S3 (bật log file validation để chống sửa log). Organization trail cho mọi account.",
      "<b>AWS Config:</b> lịch sử cấu hình tài nguyên và rule kiểm tra tuân thủ (ví dụ phát hiện S3 bucket public); có thể tự khắc phục (remediation) bằng SSM Automation.",
      "<b>Systems Manager (SSM):</b> Session Manager (truy cập shell không cần SSH), Patch Manager, Run Command, Parameter Store, Automation.",
      "<b>Trusted Advisor:</b> khuyến nghị về chi phí, bảo mật, hiệu năng, giới hạn dịch vụ.",
      "<b>CloudFormation:</b> hạ tầng dạng code (IaC); StackSets triển khai qua nhiều account và region."
    ],
    examTips: [
      "Ai đã xóa EC2 instance? → CloudTrail.",
      "Kiểm tra tài nguyên có tuân thủ quy định cấu hình không và xem lịch sử thay đổi → AWS Config.",
      "Patch hàng loạt EC2 → SSM Patch Manager.",
      "Triển khai hạ tầng lặp lại được ở nhiều region → CloudFormation (StackSets)."
    ],
    compare: []
  },

  // ───────────── MIGRATION ─────────────
  {
    id: "migration",
    name: "DMS, MGN & Migration",
    fullName: "AWS Database Migration Service / Application Migration Service / Application Discovery Service",
    category: "Migration",
    priority: 2,
    summary: "Chuyển database và máy chủ từ on-premises hoặc cloud khác lên AWS với thời gian ngừng ngắn. Chuyển file thì xem mục Storage Gateway, DataSync & Snow.",
    keyPoints: [
      {
        label: "Chọn công cụ",
        note: "Hỏi trước: đang chuyển cái gì?",
        columns: ["Cần chuyển", "Dùng"],
        rows: [
          ["Database", "DMS (khác engine thì thêm SCT hoặc DMS Schema Conversion)"],
          ["Cả máy chủ (VM, máy vật lý)", "MGN"],
          ["File, NAS", "DataSync, hoặc chuyển vật lý nếu mạng quá chậm"],
          ["Chưa biết có những máy chủ nào", "Application Discovery Service"]
        ]
      },
      "<b>DMS:</b> sao chép dữ liệu từ database nguồn sang đích trong khi <b>nguồn vẫn hoạt động</b>. Nguồn và đích có thể là on-premises, EC2, RDS; đích còn có thể là S3, Redshift, DynamoDB...",
      {
        label: "Kiểu migration của DMS",
        columns: ["Kiểu", "Cách hoạt động", "Dùng khi"],
        rows: [
          ["Full load", "Chép toàn bộ dữ liệu hiện có một lần.", "Chấp nhận ngừng hệ thống trong lúc chép."],
          ["Full load + CDC", "Chép dữ liệu hiện có, rồi tiếp tục đồng bộ các thay đổi mới (CDC: change data capture).", "Cần <b>downtime tối thiểu</b>: đợi hai bên khớp nhau rồi chuyển ứng dụng sang."],
          ["CDC only", "Chỉ đồng bộ thay đổi.", "Đã chép dữ liệu ban đầu bằng công cụ khác, hoặc cần đồng bộ liên tục."]
        ]
      },
      {
        label: "Cùng hay khác engine",
        columns: ["Kiểu", "Ví dụ", "Cần gì"],
        rows: [
          ["Homogeneous (cùng engine)", "MySQL sang RDS MySQL", "Chỉ cần DMS hoặc công cụ có sẵn của database."],
          ["Heterogeneous (khác engine)", "Oracle sang Aurora PostgreSQL", "Chuyển đổi schema và stored procedure trước bằng <b>SCT</b> hoặc <b>DMS Schema Conversion</b>, sau đó DMS chuyển dữ liệu."]
        ]
      },
      "<b>MGN (Application Migration Service):</b> chuyển nguyên máy chủ sang EC2 (lift-and-shift). Cài agent lên máy nguồn, dữ liệu ổ đĩa được sao chép liên tục, chạy thử rồi mới chuyển hẳn (cutover) trong thời gian ngắn. Hiện nay: đổi tên thành AWS Transform MGN từ 06/2026, tính năng giữ nguyên.",
      "<b>Application Discovery Service:</b> thu thập thông tin máy chủ on-premises (cấu hình, mức sử dụng, kết nối giữa các máy) để lập kế hoạch. Có kiểu agentless cho VMware và kiểu cài agent để lấy chi tiết hơn. Hiện nay: không nhận khách mới từ 07/11/2025, thay bằng AWS Transform.",
      {
        label: "Chiến lược migration (7 R)",
        columns: ["Chiến lược", "Nghĩa là", "Ví dụ"],
        rows: [
          ["Rehost", "Chuyển nguyên trạng, không sửa.", "VM sang EC2 bằng MGN."],
          ["Replatform", "Đổi một phần sang dịch vụ managed, code gần như giữ nguyên.", "MySQL tự cài sang RDS."],
          ["Refactor", "Viết lại theo kiểu cloud-native.", "Ứng dụng nguyên khối sang Lambda và DynamoDB."],
          ["Repurchase", "Bỏ phần mềm cũ, mua SaaS.", "CRM tự cài sang Salesforce."],
          ["Relocate", "Chuyển cả nền tảng ảo hóa, không đổi ứng dụng.", "Cụm VMware sang môi trường VMware trên AWS."],
          ["Retain", "Giữ lại, chưa chuyển.", "Hệ thống còn vướng quy định."],
          ["Retire", "Tắt hẳn vì không còn dùng.", "Ứng dụng không ai dùng."]
        ]
      }
    ],
    examTips: [
      "Chuyển database lên AWS với downtime tối thiểu → DMS full load + CDC.",
      "Chuyển Oracle sang Aurora PostgreSQL → SCT (hoặc DMS Schema Conversion) kết hợp DMS.",
      "Chuyển hàng trăm VM lên EC2 mà không sửa ứng dụng → Application Migration Service (MGN).",
      "Đồng bộ liên tục từ database on-premises sang AWS → DMS với CDC."
    ],
    compare: [
      ["DataSync", "Chuyển file và object, không hiểu dữ liệu bên trong database."],
      ["Elastic Disaster Recovery (DRS)", "Cũng sao chép máy chủ liên tục, nhưng để dự phòng sự cố lâu dài. MGN để chuyển một lần."]
    ]
  },

  // ───────────── AI/ML ─────────────
  {
    id: "ai-ml",
    name: "AI/ML Services",
    fullName: "Amazon Comprehend / Textract / Rekognition / Transcribe / Translate / Polly / Lex / Kendra / SageMaker AI",
    category: "AI/ML",
    priority: 2,
    summary: "Các dịch vụ AI có sẵn model, gọi qua API là dùng được, không cần biết ML. Đề thường chỉ cần nhận ra loại dữ liệu đầu vào (text, ảnh, giọng nói) và việc cần làm để chọn đúng tên.",
    keyPoints: [
      {
        label: "Chọn dịch vụ theo việc cần làm",
        note: "Hỏi trước: dữ liệu đầu vào là gì (text, tài liệu, ảnh/video, âm thanh), cần ra kết quả gì?",
        columns: ["Dịch vụ", "Đầu vào → đầu ra", "Dùng khi", "Từ khóa trong đề"],
        rows: [
          ["Comprehend", "<b>Text</b> → sentiment, entity, key phrase, ngôn ngữ, topic, PII.", "Phân tích cảm xúc review, bài báo, ticket hỗ trợ; tìm chủ đề; phát hiện thông tin cá nhân.", "sentiment, tone, entities, key phrases, topics, NLP"],
          ["Textract", "<b>Tài liệu</b> (PDF, ảnh scan) → text, form (key-value), bảng.", "Số hóa hóa đơn, hồ sơ, giấy tờ tùy thân, PDF scan.", "extract text, scanned documents, forms, tables, OCR"],
          ["Rekognition", "<b>Ảnh/video</b> → vật thể, khuôn mặt, người nổi tiếng, chữ trong ảnh, nội dung không phù hợp.", "Nhận diện khuôn mặt, kiểm duyệt ảnh do người dùng upload, phân tích video.", "image, video, face, object detection, content moderation"],
          ["Transcribe", "<b>Giọng nói</b> → text.", "Phụ đề, ghi biên bản cuộc gọi, có thể tự che PII trong bản ghi.", "speech-to-text, transcript, call center audio"],
          ["Polly", "<b>Text</b> → giọng nói.", "Đọc bài viết thành audio, trợ lý giọng nói.", "text-to-speech, lifelike voice"],
          ["Translate", "<b>Text</b> → text ngôn ngữ khác.", "Dịch nội dung website, tài liệu, chat đa ngôn ngữ.", "translate, localization, multilingual"],
          ["Lex", "Hội thoại (text/giọng nói) → chatbot hiểu ý định.", "Chatbot, voice bot cho call center (kết hợp Amazon Connect).", "chatbot, conversational interface, intents"],
          ["Kendra", "Câu hỏi bằng ngôn ngữ tự nhiên → câu trả lời tìm trong tài liệu nội bộ.", "Tìm kiếm thông minh trên kho tài liệu doanh nghiệp (S3, SharePoint, wiki...).", "intelligent search, enterprise documents, natural language questions"],
          ["Personalize", "Lịch sử tương tác → gợi ý cá nhân hóa.", "Gợi ý sản phẩm, phim, bài viết.", "recommendations, personalized"],
          ["SageMaker AI", "Dữ liệu của bạn → model <b>tự build/train</b> và deploy.", "Không có dịch vụ AI sẵn nào làm được, cần model riêng.", "custom model, train, data scientists"]
        ]
      },
      "<b>Dịch vụ AI có sẵn</b> (Comprehend, Textract, Rekognition...) là fully managed, trả tiền theo lượng gọi API, không cần chuẩn bị dữ liệu train. Đề hỏi <b>least operational overhead</b> mà có dịch vụ sẵn làm được thì chọn dịch vụ đó, không chọn SageMaker.",
      "<b>Comprehend</b> có thể gọi realtime cho từng đoạn text hoặc chạy <b>async job</b> trên cả thư mục file ở S3, kết quả ghi lại vào S3. Có <b>Custom Classification / Custom Entity Recognition</b> khi cần nhãn riêng mà vẫn không phải tự quản lý model. <b>Comprehend Medical</b> chuyên cho văn bản y tế.",
      "<b>Textract</b> khác OCR thông thường: giữ được cấu trúc form và bảng. Có API riêng cho hóa đơn (AnalyzeExpense) và giấy tờ tùy thân (AnalyzeID).",
      "<b>Augmented AI (A2I):</b> gửi kết quả có độ tin cậy thấp (ví dụ từ Textract, Rekognition) cho người kiểm tra lại.",
      "<b>SageMaker AI</b> (tên mới của SageMaker từ 12/2024): nền tảng đầy đủ để chuẩn bị dữ liệu, train, tune, deploy model. Đề viết \"SageMaker\" là cùng một dịch vụ.",
      "<b>Bedrock:</b> gọi các foundation model (LLM) qua API, serverless. Dùng khi đề nói tới generative AI, tóm tắt, sinh nội dung, chatbot dùng LLM."
    ],
    examTips: [
      "Phân tích sentiment/tone và chủ đề của text, ít vận hành nhất → Comprehend.",
      "Trích xuất text, form, bảng từ PDF hoặc tài liệu scan → Textract.",
      "Tài liệu scan cần phân tích cảm xúc → Textract trích text rồi Comprehend phân tích, kết quả lưu S3.",
      "Kiểm duyệt ảnh/video người dùng upload, nhận diện khuôn mặt → Rekognition.",
      "Ghi âm cuộc gọi cần chuyển thành text rồi phân tích → Transcribe + Comprehend.",
      "Tìm thông tin cá nhân (PII) trong text → Comprehend; trong file âm thanh → Transcribe (PII redaction).",
      "Cho nhân viên hỏi bằng ngôn ngữ tự nhiên trên kho tài liệu nội bộ → Kendra.",
      "Đề nói \"custom model\", \"data scientists\", \"train\" và không có dịch vụ sẵn phù hợp → SageMaker AI."
    ],
    compare: [
      ["Rekognition vs Comprehend", "Rekognition xử lý <b>ảnh/video</b>, không phân tích được cảm xúc của văn bản. Thấy đáp án dùng Rekognition để phân tích tone của text là sai."],
      ["Textract vs Comprehend", "Textract <b>lấy text ra</b> khỏi tài liệu; Comprehend <b>hiểu nội dung</b> text. Hay đi cùng nhau thành pipeline."],
      ["SageMaker AI vs dịch vụ AI sẵn", "SageMaker tự train và vận hành model, operational overhead cao. Chỉ chọn khi dịch vụ sẵn không đáp ứng được."],
      ["Athena / QuickSight", "Query và vẽ dashboard, không tự phân tích sentiment. Có thể dùng sau Comprehend để xem kết quả lưu trên S3."]
    ]
  },

  // ───────────── KHÁI NIỆM ─────────────
  {
    id: "global-infra",
    name: "Hạ tầng toàn cầu & HA",
    fullName: "Region, Availability Zone, Edge Location",
    category: "Khái niệm",
    priority: 3,
    summary: "Nền tảng để thiết kế hệ thống chịu lỗi (Resilient Architectures, 26% đề thi).",
    keyPoints: [
      "<b>Region:</b> khu vực địa lý, gồm nhiều AZ. Chọn region theo yêu cầu pháp lý, độ trễ, dịch vụ có sẵn và giá.",
      "<b>Availability Zone:</b> một hoặc nhiều data center độc lập trong region, kết nối độ trễ thấp.",
      "<b>Edge Location:</b> dùng cho CloudFront, Route 53, Global Accelerator.",
      {
        label: "Đưa AWS tới gần hơn",
        note: "Dùng khi region gần nhất vẫn quá xa hoặc dữ liệu phải nằm tại chỗ.",
        columns: ["Loại", "Là gì", "Dùng khi", "Từ khóa trong đề"],
        rows: [
          ["Local Zones", "Phần mở rộng của region, đặt gần thành phố lớn. Chạy được EC2, EBS và một số dịch vụ.", "Người dùng ở một thành phố cần độ trễ vài mili giây: game, dựng video.", "single-digit millisecond latency, metro area"],
          ["Wavelength", "Hạ tầng AWS đặt trong mạng <b>5G</b> của nhà mạng.", "Ứng dụng di động cần độ trễ cực thấp: AR/VR, xe tự lái.", "5G, mobile edge"],
          ["Outposts", "Tủ máy chủ AWS đặt <b>tại data center của bạn</b>, dùng cùng API với AWS.", "Dữ liệu bắt buộc ở tại chỗ, hoặc cần độ trễ thấp tới hệ thống on-premises.", "on-premises, data residency"]
        ]
      },
      "<b>High Availability:</b> chạy trên nhiều AZ (ELB + ASG nhiều AZ, RDS Multi-AZ).",
      "<b>Scaling:</b> vertical (instance to hơn) và horizontal (thêm instance).",
      "<b>Stateless application:</b> đưa session ra ElastiCache hoặc DynamoDB để scale ngang dễ dàng.",
      "<b>Loose coupling:</b> dùng SQS, SNS, EventBridge giữa các thành phần."
    ],
    examTips: [
      "Yêu cầu \"highly available\" → triển khai trên ít nhất 2 AZ.",
      "Dữ liệu không được rời khỏi quốc gia → chọn region phù hợp (có thể dùng SCP chặn region khác).",
      "Câu hỏi \"LEAST operational overhead\" → ưu tiên dịch vụ managed hoặc serverless.",
      "Chạy dịch vụ AWS nhưng dữ liệu phải nằm trong data center của công ty → Outposts.",
      "Ứng dụng di động cần độ trễ cực thấp qua mạng 5G → Wavelength.",
      "Người dùng tại một thành phố xa region cần độ trễ vài mili giây → Local Zones."
    ],
    compare: []
  },
  {
    id: "dr",
    name: "Disaster Recovery",
    fullName: "Chiến lược DR: RPO & RTO",
    category: "Khái niệm",
    priority: 3,
    summary: "Bốn chiến lược DR, đánh đổi giữa chi phí và thời gian khôi phục.",
    keyPoints: [
      "<b>RPO</b> (Recovery Point Objective): lượng dữ liệu tối đa chấp nhận mất (tính theo thời gian).",
      "<b>RTO</b> (Recovery Time Objective): thời gian tối đa chấp nhận hệ thống ngừng.",
      "<b>Backup & Restore:</b> rẻ nhất, RPO/RTO tính bằng giờ.",
      "<b>Pilot Light:</b> phần lõi (database) luôn chạy và đồng bộ, phần còn lại khởi động khi có sự cố; RPO/RTO cỡ hàng chục phút.",
      "<b>Warm Standby:</b> bản thu nhỏ của toàn hệ thống luôn chạy, scale lên khi có sự cố; RTO cỡ phút.",
      "<b>Multi-Site Active-Active:</b> chạy đầy đủ ở nhiều region; RPO/RTO gần bằng 0, đắt nhất.",
      "Công cụ: AWS Backup (backup tập trung, copy sang region/account khác), AWS Elastic Disaster Recovery, Aurora Global Database, DynamoDB Global Tables, S3 CRR, Route 53 failover."
    ],
    examTips: [
      "Chi phí thấp nhất, chấp nhận vài giờ → Backup & Restore.",
      "Database phải luôn đồng bộ nhưng tiết kiệm chi phí cho phần còn lại → Pilot Light.",
      "RTO vài phút, có hệ thống chạy sẵn ở mức nhỏ → Warm Standby.",
      "RTO/RPO gần như bằng 0 → Multi-Site Active-Active.",
      "Quản lý backup tập trung cho nhiều dịch vụ và account → AWS Backup."
    ],
    compare: []
  },
  {
    id: "cost",
    name: "Tối ưu chi phí",
    fullName: "Cost Optimization (20% đề thi)",
    category: "Khái niệm",
    priority: 3,
    summary: "Các nguyên tắc và công cụ tối ưu chi phí hay gặp trong đề.",
    keyPoints: [
      "<b>Compute:</b> Savings Plans / Reserved cho tải ổn định, Spot cho tải chịu gián đoạn, right-sizing, Graviton (ARM) cho giá/hiệu năng tốt hơn.",
      "<b>Storage:</b> S3 lifecycle, Intelligent-Tiering, gp2 → gp3, xóa snapshot và EBS không dùng.",
      "<b>Network:</b> truyền dữ liệu <b>vào</b> AWS miễn phí; truyền giữa các AZ và ra internet có phí. Dùng Gateway Endpoint thay NAT Gateway cho traffic S3/DynamoDB. CloudFront giảm chi phí truyền dữ liệu ra ngoài.",
      "<b>Serverless</b> (Lambda, Fargate, DynamoDB on-demand, Aurora Serverless) cho tải không đều.",
      "<b>Công cụ:</b> Cost Explorer (phân tích, dự báo) · AWS Budgets (cảnh báo vượt ngân sách) · Cost and Usage Report (chi tiết nhất) · Compute Optimizer (gợi ý right-sizing) · Cost Allocation Tags.",
      "Tắt môi trường dev/test ngoài giờ làm việc (Instance Scheduler, scheduled scaling)."
    ],
    examTips: [
      "Chi phí NAT Gateway cao vì traffic tới S3 → Gateway VPC Endpoint.",
      "Nhận cảnh báo khi chi tiêu vượt ngưỡng → AWS Budgets.",
      "Tìm instance đang dùng thừa tài nguyên → Compute Optimizer.",
      "Phân bổ chi phí theo phòng ban → Cost Allocation Tags."
    ],
    compare: []
  }
];

// Các pattern kiến trúc: những dịch vụ thường đi cùng nhau.
// flow: các bước theo thứ tự; dạng "Tên hiển thị|id-dịch-vụ" để tạo link, hoặc chỉ "Tên" nếu không link.
// services: id các dịch vụ liên quan; pattern sẽ hiện trong trang chi tiết của các dịch vụ này.
const PATTERNS = [
  // ── Web & Frontend ──
  {
    id: "static-site",
    group: "Web & Frontend",
    title: "Host frontend tĩnh (SPA / static website)",
    flow: ["Người dùng", "Route 53|route53", "CloudFront|cloudfront", "S3 (private, OAC)|s3"],
    desc: "Build React/Vue/Angular thành file tĩnh và đặt trên S3. CloudFront cache tại edge và gắn HTTPS bằng chứng chỉ ACM (tạo ở us-east-1). OAC giữ bucket ở chế độ private. Route 53 dùng Alias record trỏ domain về CloudFront.",
    when: "Website tĩnh, người dùng toàn cầu, chi phí thấp, không cần server."
  },
  {
    id: "three-tier",
    group: "Web & Frontend",
    title: "Web app 3 tầng có high availability",
    flow: ["Route 53|route53", "ALB|elb", "EC2 trong ASG (nhiều AZ)|asg", "ElastiCache|elasticache", "RDS Multi-AZ|rds"],
    desc: "ALB ở public subnet; EC2 trong ASG ở private subnet trên ít nhất 2 AZ; database ở private subnet với Multi-AZ. Session lưu ở ElastiCache hoặc DynamoDB để EC2 stateless. EC2 đi ra internet qua NAT Gateway mỗi AZ.",
    when: "Kiến trúc web cổ điển cần highly available và scalable.",
    services: ["vpc", "ec2"]
  },
  {
    id: "web-protection",
    group: "Web & Frontend",
    title: "Bảo vệ ứng dụng web trước tấn công",
    flow: ["Người dùng", "WAF + Shield|security-services", "CloudFront|cloudfront", "ALB|elb", "Ứng dụng"],
    desc: "WAF chặn SQL injection, XSS và lọc theo rate/IP/quốc gia. Shield Standard chống DDoS tầng 3/4 miễn phí; Shield Advanced cho mức bảo vệ cao hơn. Origin chỉ nhận traffic từ CloudFront (custom header hoặc managed prefix list).",
    when: "Đề nhắc tới SQL injection, DDoS, chặn IP hoặc chặn quốc gia."
  },
  {
    id: "containers-web",
    group: "Web & Frontend",
    title: "Ứng dụng container không cần quản lý server",
    flow: ["ALB|elb", "ECS trên Fargate|containers", "EFS (dữ liệu dùng chung)|efs-fsx"],
    desc: "Image lưu trong ECR. ALB routing theo path tới từng service. Các task cần chia sẻ file thì mount EFS. Secret lấy từ Secrets Manager qua task definition.",
    when: "Container, microservices, \"không muốn quản lý server\"."
  },
  {
    id: "global-tcp",
    group: "Web & Frontend",
    title: "Ứng dụng TCP/UDP toàn cầu cần IP tĩnh",
    flow: ["Người dùng", "Global Accelerator|cloudfront", "NLB ở nhiều region|elb", "EC2|ec2"],
    desc: "Global Accelerator cấp 2 IP anycast tĩnh, đưa traffic vào mạng AWS gần người dùng nhất và failover giữa các region trong vài giây.",
    when: "Game, VoIP, IoT; đối tác cần whitelist IP cố định."
  },

  // ── Serverless & Event-driven ──
  {
    id: "serverless-api",
    group: "Serverless & Event-driven",
    title: "Backend API serverless",
    flow: ["Client", "Cognito User Pools|cognito", "API Gateway|apigw", "Lambda|lambda", "DynamoDB|dynamodb"],
    desc: "Cognito xác thực người dùng và cấp JWT; API Gateway kiểm tra token, throttling, cache. Lambda xử lý logic; DynamoDB lưu dữ liệu. Kết hợp với pattern host frontend trên S3 + CloudFront là thành một web app full-serverless.",
    when: "\"Serverless\", \"least operational overhead\", tải không đều."
  },
  {
    id: "s3-event",
    group: "Serverless & Event-driven",
    title: "Xử lý file khi upload lên S3",
    flow: ["Upload", "S3|s3", "S3 Event Notification", "Lambda|lambda", "S3 / DynamoDB"],
    desc: "Mỗi object mới kích hoạt Lambda để tạo thumbnail, quét file, trích metadata. Khi lượng file lớn hoặc cần retry, đặt SQS ở giữa: S3 → SQS → Lambda.",
    when: "Tạo thumbnail, xử lý ảnh/video/tài liệu ngay khi upload."
  },
  {
    id: "document-ai",
    group: "Serverless & Event-driven",
    title: "Phân tích nội dung tài liệu bằng AI",
    flow: ["PDF / tài liệu scan trên S3|s3", "Textract|ai-ml", "Comprehend|ai-ml", "Kết quả trên S3|s3", "Athena / QuickSight|analytics"],
    desc: "Textract trích text, form và bảng từ tài liệu. Comprehend phân tích sentiment, entity, key phrase của text đó. Kết quả JSON lưu ở S3 để query bằng Athena hoặc vẽ dashboard bằng QuickSight. Lambda hoặc Step Functions điều phối các bước khi có file mới.",
    when: "\"Analyze sentiment / tone\" của tài liệu, bài báo, hồ sơ scan; \"least operational overhead\".",
    services: ["lambda", "step-functions"]
  },
  {
    id: "mobile-upload",
    group: "Serverless & Event-driven",
    title: "Client upload trực tiếp lên S3",
    flow: ["App mobile / web", "Cognito Identity Pools|cognito", "S3|s3"],
    desc: "Client nhận credential tạm thời (Identity Pools) hoặc pre-signed URL (tính năng của S3, do backend tạo), rồi upload thẳng lên S3 thay vì đi qua server, giảm tải và chi phí.",
    when: "Người dùng upload file lớn; không muốn file đi qua EC2."
  },
  {
    id: "queue-decouple",
    group: "Serverless & Event-driven",
    title: "Tách rời bằng hàng đợi (decoupling)",
    flow: ["Producer (web tier)", "SQS|sqs", "Worker EC2 trong ASG / Lambda|asg"],
    desc: "Request được ghi vào SQS để không bị mất khi tải tăng đột biến. Worker scale theo độ dài hàng đợi. Message lỗi nhiều lần chuyển sang DLQ. Cần thứ tự và không trùng thì dùng FIFO.",
    when: "\"Decouple\", \"không mất request khi tải đột biến\", xử lý bất đồng bộ.",
    services: ["ec2", "lambda"]
  },
  {
    id: "fan-out",
    group: "Serverless & Event-driven",
    title: "Fan-out: một sự kiện, nhiều nơi xử lý",
    flow: ["Sự kiện (đơn hàng mới)", "SNS topic|sns-eventbridge", "Nhiều SQS queue|sqs", "Các service xử lý độc lập"],
    desc: "Mỗi hệ thống (thanh toán, kho, email) có queue riêng nên xử lý song song và không ảnh hưởng lẫn nhau. Dùng SNS message filtering để mỗi queue chỉ nhận loại message cần thiết.",
    when: "Một sự kiện cần gửi tới nhiều hệ thống, đảm bảo không mất message."
  },
  {
    id: "dynamo-stream",
    group: "Serverless & Event-driven",
    title: "Phản ứng khi dữ liệu thay đổi",
    flow: ["DynamoDB|dynamodb", "DynamoDB Streams", "Lambda|lambda", "SNS / OpenSearch / bảng khác"],
    desc: "Mỗi thay đổi item kích hoạt Lambda để gửi thông báo, đồng bộ index tìm kiếm, hoặc ghi audit.",
    when: "\"Khi có item mới\", \"gửi email khi đơn hàng được tạo\"."
  },
  {
    id: "scheduled-job",
    group: "Serverless & Event-driven",
    title: "Chạy job định kỳ không cần server",
    flow: ["EventBridge Scheduler|sns-eventbridge", "Lambda / ECS task|lambda"],
    desc: "Thay cho cron job trên EC2. Job ngắn dưới 15 phút dùng Lambda; job dài hơn chạy ECS task trên Fargate.",
    when: "Chạy script theo lịch, muốn bỏ EC2 chỉ để chạy cron."
  },
  {
    id: "workflow",
    group: "Serverless & Event-driven",
    title: "Workflow nhiều bước",
    flow: ["Trigger", "Step Functions|step-functions", "Lambda / ECS / dịch vụ AWS|lambda"],
    desc: "Step Functions điều phối thứ tự các bước, rẽ nhánh, chạy song song, retry và xử lý lỗi; hỗ trợ bước chờ người duyệt.",
    when: "Quy trình nhiều bước, cần retry hoặc phê duyệt thủ công."
  },
  {
    id: "lambda-rds",
    group: "Serverless & Event-driven",
    title: "Lambda kết nối database quan hệ",
    flow: ["Lambda (trong VPC)|lambda", "RDS Proxy|rds", "RDS / Aurora|aurora"],
    desc: "RDS Proxy gom kết nối nên hàng nghìn Lambda chạy đồng thời không làm cạn connection của DB. Thông tin đăng nhập DB lưu trong Secrets Manager.",
    when: "\"Too many connections\" khi Lambda scale.",
    services: ["kms"]
  },

  // ── Dữ liệu & Phân tích ──
  {
    id: "streaming",
    group: "Dữ liệu & Phân tích",
    title: "Thu thập dữ liệu streaming",
    flow: ["Producer (clickstream, IoT)", "Kinesis Data Streams|kinesis", "Data Firehose|kinesis", "S3|s3"],
    desc: "Data Streams cho xử lý real-time và đọc lại dữ liệu; Firehose đọc thẳng từ Data Streams để nạp vào S3. Lambda hoặc Managed Service for Apache Flink là bước xử lý tùy chọn, đọc song song từ Data Streams. Nếu chỉ cần nạp vào S3/Redshift/OpenSearch thì dùng thẳng Firehose cho đơn giản.",
    when: "Dữ liệu real-time, clickstream, log, IoT."
  },
  {
    id: "data-lake",
    group: "Dữ liệu & Phân tích",
    title: "Data lake serverless trên S3",
    flow: ["S3 (Parquet, partition)|s3", "Glue Crawler / Data Catalog|analytics", "Athena|analytics", "QuickSight"],
    desc: "Glue khám phá schema và chuyển CSV/JSON sang Parquet. Athena chạy SQL trực tiếp trên S3, trả tiền theo dữ liệu quét. QuickSight làm dashboard.",
    when: "Truy vấn ad-hoc dữ liệu trên S3, không muốn quản lý cluster."
  },
  {
    id: "log-archive",
    group: "Dữ liệu & Phân tích",
    title: "Lưu trữ log lâu dài giá rẻ",
    flow: ["CloudWatch Logs|cloudwatch", "Subscription filter", "Data Firehose|kinesis", "S3|s3", "Lifecycle → Glacier|s3-classes"],
    desc: "Log mới tra cứu bằng CloudWatch Logs Insights; log cũ chuyển sang S3 rồi Glacier theo lifecycle để tiết kiệm. Truy vấn log trên S3 bằng Athena khi cần.",
    when: "Giữ log nhiều năm cho tuân thủ với chi phí thấp."
  },
  {
    id: "read-scaling",
    group: "Dữ liệu & Phân tích",
    title: "Giảm tải đọc cho database",
    flow: ["Ứng dụng", "ElastiCache (cache-aside)|elasticache", "RDS / Aurora + Read Replicas|rds"],
    desc: "Truy vấn lặp lại lấy từ cache; truy vấn báo cáo chuyển sang Read Replica. Với DynamoDB thì dùng DAX.",
    when: "DB quá tải do đọc, cần giảm độ trễ.",
    services: ["aurora", "dynamodb"]
  },

  // ── Mạng & Hybrid ──
  {
    id: "private-s3",
    group: "Mạng & Hybrid",
    title: "Truy cập S3 từ private subnet",
    flow: ["EC2 trong private subnet|vpc", "VPC Gateway Endpoint", "S3 / DynamoDB|s3"],
    desc: "Traffic tới S3/DynamoDB đi trong mạng AWS, không qua internet, không tốn phí NAT Gateway. Bucket policy có thể giới hạn chỉ cho truy cập qua endpoint (aws:SourceVpce). Các dịch vụ khác dùng Interface Endpoint.",
    when: "\"Không đi qua internet\", giảm chi phí NAT Gateway.",
    services: ["cost", "dynamodb"]
  },
  {
    id: "hybrid",
    group: "Mạng & Hybrid",
    title: "Kết nối on-premises với nhiều VPC",
    flow: ["Data center", "Direct Connect (chính) + VPN (dự phòng)|hybrid-network", "Transit Gateway|vpc", "Nhiều VPC"],
    desc: "Direct Connect cho băng thông ổn định; Site-to-Site VPN làm đường dự phòng rẻ. Transit Gateway là hub cho mọi VPC. Cần mã hóa trên DX thì chạy VPN qua DX.",
    when: "Hybrid cloud, nhiều VPC, yêu cầu băng thông ổn định."
  },
  {
    id: "data-migration",
    group: "Mạng & Hybrid",
    title: "Di chuyển dữ liệu lên AWS",
    flow: ["NAS / file server on-premises", "DataSync (online) hoặc Snowball (offline)|hybrid-storage", "S3 / EFS / FSx|efs-fsx"],
    desc: "Mạng đủ nhanh thì dùng DataSync (có lịch, giữ metadata). Dữ liệu cỡ trăm TB trở lên hoặc mạng yếu thì dùng Snowball (hiện nay: từ 07/11/2025 Snowball Edge chỉ còn cho khách hàng cũ; khách mới dùng AWS Data Transfer Terminal để chuyển vật lý). Ứng dụng vẫn cần truy cập dạng NFS/SMB từ on-premises thì dùng Storage Gateway.",
    when: "Migration dữ liệu lớn; chọn theo băng thông và thời hạn."
  },
  {
    id: "db-migration",
    group: "Mạng & Hybrid",
    title: "Di chuyển database với downtime tối thiểu",
    flow: ["Oracle on-premises", "SCT (đổi schema)|migration", "DMS full load + CDC|migration", "Aurora PostgreSQL|aurora"],
    desc: "SCT chuyển đổi schema và stored procedure, DMS chép dữ liệu rồi đồng bộ thay đổi liên tục trong khi database cũ vẫn chạy. Khi hai bên khớp nhau thì chuyển ứng dụng sang database mới. Cùng engine (MySQL sang RDS MySQL) thì không cần SCT.",
    when: "Đề nhắc tới migrate database, đổi engine, \"minimal downtime\".",
    services: ["rds"]
  },

  // ── HA & DR ──
  {
    id: "multi-region",
    group: "HA & Disaster Recovery",
    title: "Ứng dụng multi-region",
    flow: ["Route 53 (latency / failover)|route53", "ALB ở mỗi region|elb", "Aurora Global DB / DynamoDB Global Tables|aurora"],
    desc: "Route 53 đưa người dùng tới region gần nhất hoặc chuyển sang region dự phòng khi health check lỗi. Database sao chép giữa các region với độ trễ thấp. S3 dùng Cross-Region Replication.",
    when: "DR với RPO/RTO thấp, người dùng toàn cầu.",
    services: ["dynamodb", "dr", "global-infra"]
  },
  {
    id: "backup",
    group: "HA & Disaster Recovery",
    title: "Backup tập trung",
    flow: ["EBS / RDS / DynamoDB / EFS", "AWS Backup (backup plan)|dr", "Copy sang region / account khác"],
    desc: "AWS Backup quản lý lịch và thời gian giữ backup cho nhiều dịch vụ ở một chỗ. Copy sang account khác giúp chống xóa nhầm hoặc ransomware; Backup Vault Lock chống xóa backup.",
    when: "Backup nhiều dịch vụ, nhiều account, yêu cầu tuân thủ.",
    services: ["ebs", "rds"]
  },
  {
    id: "self-healing",
    group: "HA & Disaster Recovery",
    title: "Giám sát và tự phục hồi",
    flow: ["CloudWatch metric|cloudwatch", "CloudWatch Alarm", "SNS (thông báo)|sns-eventbridge", "ASG / EC2 recover|asg"],
    desc: "Alarm vừa gửi thông báo qua SNS vừa kích hoạt hành động: scale ASG hoặc recover EC2. ASG dùng ELB health check để thay instance lỗi.",
    when: "Tự động phát hiện và xử lý sự cố, thông báo cho đội vận hành."
  },

  // ── Bảo mật & Quản trị ──
  {
    id: "multi-account",
    group: "Bảo mật & Quản trị",
    title: "Quản trị nhiều account",
    flow: ["Organizations + Control Tower|iam", "SCP chặn hành động / region", "IAM Identity Center (SSO)", "Các account thành viên"],
    desc: "Control Tower dựng landing zone theo best practice. SCP đặt giới hạn quyền tối đa cho từng OU. Nhân viên đăng nhập một lần qua IAM Identity Center. Log tập trung bằng Organization trail của CloudTrail.",
    when: "Nhiều account, nhiều team, cần kiểm soát tập trung.",
    services: ["cloudtrail-config"]
  },
  {
    id: "threat-response",
    group: "Bảo mật & Quản trị",
    title: "Phát hiện và tự động xử lý mối đe dọa",
    flow: ["GuardDuty / Config rule|security-services", "EventBridge|sns-eventbridge", "Lambda / SSM Automation|lambda", "SNS thông báo"],
    desc: "Finding từ GuardDuty hoặc vi phạm từ AWS Config được đẩy qua EventBridge để tự động cô lập instance, sửa cấu hình (ví dụ tắt public bucket), và báo cho đội bảo mật.",
    when: "\"Tự động khắc phục\" (auto remediation) sự cố bảo mật.",
    services: ["cloudtrail-config"]
  },
  {
    id: "encryption",
    group: "Bảo mật & Quản trị",
    title: "Mã hóa dữ liệu có kiểm soát và audit",
    flow: ["KMS customer managed key|kms", "S3 (SSE-KMS) / EBS / RDS (mã hóa bằng KMS)|ebs", "CloudTrail ghi lại việc dùng key|cloudtrail-config"],
    desc: "Key policy quy định ai được dùng key; mọi lần mã hóa/giải mã đều được CloudTrail ghi lại. Copy snapshot EBS/RDS (hoặc AWS Backup) sang region khác luôn được mã hóa lại bằng key ở region đích, kể cả khi dùng multi-region key. Riêng S3 replication có thể dùng bản replica của multi-region key ở region đích.",
    when: "Yêu cầu kiểm soát key, audit, tuân thủ.",
    services: ["s3", "rds"]
  },

  // ── Chi phí & Hiệu năng ──
  {
    id: "cost-compute",
    group: "Chi phí & Hiệu năng",
    title: "Kết hợp các hình thức mua EC2",
    flow: ["Savings Plans / RI (tải nền)|cost", "On-Demand (tải dao động)|ec2", "Spot (tải chịu gián đoạn)|asg"],
    desc: "ASG với mixed instances policy: phần nền chạy On-Demand được phủ bởi Savings Plans, phần tăng thêm dùng Spot để giảm chi phí.",
    when: "Tối ưu chi phí compute cho tải có phần cố định và phần biến động."
  },
  {
    id: "hpc",
    group: "Chi phí & Hiệu năng",
    title: "HPC / Machine learning hiệu năng cao",
    flow: ["S3 (dữ liệu gốc)|s3", "FSx for Lustre|efs-fsx", "EC2 trong Cluster Placement Group|ec2"],
    desc: "FSx for Lustre liên kết với S3 để đọc dữ liệu với throughput cao. Cluster placement group (có thể kèm Elastic Fabric Adapter) cho độ trễ mạng thấp giữa các node.",
    when: "HPC, mô phỏng, ML training cần throughput và độ trễ thấp."
  }
];

