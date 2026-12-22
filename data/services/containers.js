// ECS / EKS / Fargate — Elastic Container Service / Elastic Kubernetes Service / AWS Fargate. Schema: xem data/README.md
SAA.add("service", {
  "id": "containers",
  "name": "ECS / EKS / Fargate",
  "fullName": "Elastic Container Service / Elastic Kubernetes Service / AWS Fargate",
  "priority": 2,
  "summary": "Nhóm dịch vụ chạy container (gói phần mềm chứa ứng dụng cùng mọi thứ nó cần để chạy) trên AWS. ECS và EKS là hai orchestrator điều phối container, trong đó ECS là sản phẩm riêng của AWS còn EKS là Kubernetes do AWS quản lý; Fargate là cách chạy container mà không phải quản lý server.",
  "sections": [
    {
      "title": "Container và orchestrator",
      "items": [
        {
          "label": "Container",
          "text": "Một <b>gói phần mềm đóng kín</b> chứa ứng dụng cùng thư viện và cấu hình nó cần, chạy như một tiến trình tách biệt trên máy chủ. Nhờ mang theo mọi thứ cần thiết, container chạy giống nhau ở mọi nơi: máy của developer, server on-premises hay AWS.",
          "children": [
            {
              "label": "Container image",
              "text": "<b>Bản đóng gói tĩnh</b> của ứng dụng (thường gọi là Docker image), dùng làm khuôn để tạo ra container. Một image chạy được thành nhiều container giống hệt nhau."
            },
            {
              "label": "ECR",
              "text": "<b>Elastic Container Registry</b>: registry (kho lưu trữ) của AWS để lưu Docker image. ECS và EKS pull (tải) image từ đây về để chạy container."
            }
          ]
        },
        {
          "label": "Orchestrator",
          "text": "Phần mềm <b>điều phối container</b>: quyết định container chạy ở đâu, chạy bao nhiêu bản, và thay bản bị lỗi. AWS có hai orchestrator là ECS và EKS.",
          "children": [
            {
              "label": "Control plane",
              "text": "<b>Phần điều khiển</b> của orchestrator: nơi lưu trạng thái mong muốn và ra quyết định điều phối. Nó tách biệt với các máy chủ thực sự chạy container."
            },
            {
              "label": "ECS",
              "text": "<b>Elastic Container Service</b>: orchestrator do AWS tự xây dựng, tích hợp sâu với ALB, IAM, CloudWatch.",
              "list": [
                "Phù hợp khi muốn đơn giản, ít vận hành và chỉ chạy trên AWS.",
                "<b>Không có phí</b> cho control plane.",
                "Cấu hình của ECS không mang sang nền tảng khác được.",
                "ECS <b>không chạy Kubernetes manifest</b>: chuyển một ứng dụng Kubernetes sang ECS thì phải viết lại thành task definition."
              ]
            },
            {
              "label": "EKS",
              "text": "<b>Elastic Kubernetes Service</b>: dịch vụ chạy <b>Kubernetes</b> (orchestrator mã nguồn mở phổ biến, chạy được trên nhiều nền tảng), trong đó AWS quản lý control plane.",
              "list": [
                "Phù hợp khi đã dùng Kubernetes, hoặc cần ứng dụng chạy được cả ở nơi khác ngoài AWS.",
                "Phức tạp hơn ECS và có <b>phí theo giờ cho mỗi cluster</b>."
              ]
            },
            {
              "type": "table",
              "label": "So sánh ECS và EKS",
              "columns": ["Tiêu chí", "ECS", "EKS"],
              "rows": [
                ["Bản chất", "Orchestrator riêng của AWS", "Kubernetes được AWS quản lý control plane"],
                ["Tích hợp", "Tích hợp sâu với ALB, IAM, CloudWatch", "Dùng API và công cụ chuẩn của Kubernetes"],
                ["Phí control plane", "Không có", "Phí theo giờ cho mỗi cluster"],
                ["Độ phức tạp", "Đơn giản, ít vận hành", "Phức tạp hơn"],
                ["Tính di động", "Chỉ chạy trên AWS; cấu hình không mang sang nền tảng khác được", "Chạy được cả ở nơi khác"],
                ["Kubernetes manifest", "<b>Không</b> chạy được, phải viết lại thành task definition", "Chạy được"]
              ]
            }
          ]
        }
      ]
    },
    {
      "title": "Nơi chạy container",
      "items": [
        {
          "label": "Nơi chạy container",
          "text": "Lựa chọn về <b>hạ tầng tính toán bên dưới</b> mà container chạy trên đó: EC2 do bạn quản lý, hoặc Fargate do AWS quản lý. Lựa chọn này áp dụng cho cả ECS và EKS.",
          "children": [
            {
              "label": "EC2",
              "text": "Kiểu chạy mà container nằm trên <b>các EC2 instance trong account của bạn</b>.",
              "list": [
                "Bạn tự patch và scale các EC2 này.",
                "Trả tiền theo EC2, kể cả khi instance còn trống chưa chạy container nào.",
                "Phù hợp khi cần GPU, cần kiểm soát hệ điều hành, hoặc tải lớn và đều để tận dụng Reserved Instance/Spot."
              ]
            },
            {
              "label": "Fargate",
              "text": "Kiểu chạy <b>serverless</b> cho container: bạn chỉ khai báo CPU/RAM cho từng task, AWS lo phần máy chủ bên dưới.",
              "list": [
                "Trả tiền theo CPU/RAM của task.",
                "Phù hợp khi muốn ít vận hành nhất, hoặc tải không đều.",
                "Không truy cập được máy chủ bên dưới.",
                "Không hỗ trợ <b>GPU</b>; trên EKS không chạy được <b>DaemonSet</b>."
              ]
            },
            {
              "type": "table",
              "label": "So sánh EC2 và Fargate",
              "columns": ["Tiêu chí", "EC2", "Fargate"],
              "rows": [
                ["Cách hoạt động", "Container chạy trên các EC2 trong account của bạn", "Khai báo CPU/RAM cho từng task, AWS lo máy chủ"],
                ["Vận hành", "Tự patch và scale EC2", "Không có máy chủ để quản lý, không truy cập được máy chủ bên dưới"],
                ["Tính tiền", "Theo EC2, kể cả khi còn trống", "Theo CPU/RAM của task"],
                ["GPU", "Có", "<b>Không</b>"],
                ["DaemonSet trên EKS", "Có", "<b>Không</b>"],
                ["Thường dùng cho", "Cần GPU, kiểm soát hệ điều hành, hoặc tải lớn và đều để tận dụng RI/Spot", "Muốn ít vận hành nhất, tải không đều"]
              ]
            }
          ]
        },
        {
          "label": "Node của EKS",
          "text": "Các <b>máy chủ chạy Pod</b> trong một cluster EKS. Khi không dùng Fargate, node là EC2 trong account của bạn, và có hai cách quản lý.",
          "children": [
            {
              "label": "Managed node groups",
              "text": "Nhóm node mà AWS <b>tự động hóa việc tạo và cập nhật</b>. Node vẫn là EC2 chạy trong account của bạn, nên đây <b>không phải serverless</b>; chỉ Fargate mới không có node để quản lý."
            },
            {
              "label": "Self-managed nodes",
              "text": "Node là EC2 do bạn tự tạo và tự gắn vào cluster. Bạn phải <b>tự patch</b> các node này."
            }
          ]
        },
        {
          "label": "Container ngoài Region",
          "text": "Các cách chạy container bằng ECS hoặc Kubernetes theo kiểu EKS ở data center của bạn thay vì trong Region của AWS.",
          "children": [
            {
              "label": "ECS Anywhere",
              "text": "Tính năng cho ECS <b>điều phối container chạy trên server của bạn</b> (on-premises hoặc VM ở nơi khác) bằng cách cài ECS agent và SSM agent lên máy đó. Control plane (phần điều phối) vẫn là ECS trong Region, nên server phải kết nối được tới AWS."
            },
            {
              "label": "EKS on Outposts",
              "text": "EKS chạy trên <b>AWS Outposts</b> (tủ máy chủ do AWS cung cấp và quản lý, đặt ngay trong data center của bạn). Dùng chung API và IAM của AWS, còn dữ liệu ở lại on-premises."
            },
            {
              "label": "EKS Anywhere",
              "text": "Phần mềm chạy Kubernetes theo kiểu EKS trên <b>phần cứng của chính bạn</b>. Bạn tự lo hạ tầng nên phải vận hành nhiều hơn EKS on Outposts."
            },
            {
              "label": "EKS Distro",
              "text": "<b>Bản phân phối Kubernetes mã nguồn mở</b> mà EKS dùng (cùng phiên bản, cùng bản vá bảo mật). Bạn tự cài và tự vận hành hoàn toàn ở bất kỳ đâu; EKS Anywhere được xây trên EKS Distro và có thêm công cụ quản lý cluster."
            },
            {
              "type": "table",
              "label": "So sánh các cách chạy container ngoài Region",
              "columns": ["Lựa chọn", "Phần cứng", "Control plane", "Mức vận hành của bạn"],
              "rows": [
                ["ECS Anywhere", "Server của bạn", "ECS trong Region", "Lo server, AWS lo điều phối"],
                ["EKS on Outposts", "Outposts do AWS cung cấp", "AWS quản lý", "Ít nhất"],
                ["EKS Anywhere", "Phần cứng của bạn", "Bạn tự chạy, có công cụ quản lý đi kèm", "Nhiều"],
                ["EKS Distro", "Bất kỳ đâu", "Bạn tự chạy hoàn toàn", "Nhiều nhất"]
              ]
            }
          ]
        }
      ]
    },
    {
      "title": "Thành phần của ECS và Kubernetes",
      "items": [
        {
          "label": "Thành phần của ECS",
          "text": "Bốn khái niệm tạo nên một ứng dụng chạy trên ECS, đi từ bản mô tả đến nhóm chứa.",
          "children": [
            {
              "label": "Task definition",
              "text": "<b>Bản mô tả dạng JSON</b> về cách chạy container: dùng image nào, bao nhiêu CPU/RAM, port, biến môi trường, IAM role. Nó giống một khuôn mẫu, tương tự Launch Template của EC2."
            },
            {
              "label": "Task",
              "text": "<b>Một lần chạy</b> của task definition, gồm một hoặc nhiều container. Task chạy đơn lẻ hợp với việc chạy xong rồi dừng (batch)."
            },
            {
              "label": "Service",
              "text": "Thành phần <b>giữ cho luôn có đủ N task đang chạy</b>: tự thay task lỗi, gắn với load balancer và auto scaling. Hợp với web/API chạy liên tục, tương tự Auto Scaling Group của EC2."
            },
            {
              "label": "Cluster",
              "text": "<b>Nhóm logic</b> chứa các task và service. Một cluster có thể chạy trên EC2, Fargate hoặc cả hai."
            }
          ]
        },
        {
          "label": "Thành phần của Kubernetes",
          "text": "Các khái niệm của Kubernetes xuất hiện khi dùng EKS.",
          "children": [
            {
              "label": "Manifest",
              "text": "File khai báo (thường viết bằng YAML) mô tả tài nguyên Kubernetes cần chạy. Vai trò tương tự task definition của ECS, nhưng hai định dạng không dùng thay cho nhau được."
            },
            {
              "label": "Pod",
              "text": "<b>Đơn vị chạy nhỏ nhất</b> của Kubernetes, gồm một hoặc vài container chạy cùng nhau. Vai trò tương tự task của ECS."
            },
            {
              "label": "Pending",
              "text": "Trạng thái của một Pod đã được tạo nhưng <b>chưa được xếp vào node nào</b>, thường vì các node không còn đủ CPU/RAM."
            },
            {
              "label": "DaemonSet",
              "text": "Loại tài nguyên Kubernetes bảo đảm <b>mỗi node chạy một bản</b> của một Pod, thường dùng cho agent thu log hoặc giám sát."
            },
            {
              "label": "Service account",
              "text": "<b>Danh tính bên trong Kubernetes</b> gán cho Pod, để xác định Pod đó là ai khi gọi API."
            }
          ]
        }
      ]
    },
    {
      "title": "Lưu trữ cho container",
      "items": [
        {
          "label": "Volume trong task definition",
          "text": "Phần khai báo trong task definition về <b>ổ lưu trữ gắn vào container</b>. Dữ liệu ghi bên trong container mất khi task dừng, nên dữ liệu cần giữ lại phải nằm trên volume.",
          "children": [
            {
              "label": "EFS volume",
              "text": "Volume là một file system <b>EFS</b> (dịch vụ lưu file dùng chung qua mạng). Đây là lưu trữ <b>persistent</b> (bền vững) và <b>dùng chung được giữa nhiều task</b>; dùng được cho cả container trên Fargate."
            },
            {
              "label": "EBS volume",
              "text": "Volume là một ổ đĩa <b>EBS</b> (ổ đĩa block gắn vào một máy). Fargate cũng gắn được EBS, nhưng volume đi <b>theo vòng đời của task</b> và <b>không dùng chung</b> giữa các task."
            },
            {
              "label": "S3",
              "text": "S3 là object storage (lưu dữ liệu dạng object, truy cập qua API), không phải file system, nên <b>không khai báo làm volume</b> trong task definition được."
            }
          ]
        }
      ]
    },
    {
      "title": "Quyền IAM cho container",
      "items": [
        {
          "label": "IAM role của ECS task",
          "text": "Một ECS task dùng <b>hai IAM role khác nhau</b>, đều khai báo trong task definition: một cho code của bạn, một cho chính ECS.",
          "children": [
            {
              "label": "Task Role",
              "text": "IAM role cấp quyền cho <b>code chạy trong container</b> khi nó gọi dịch vụ AWS, ví dụ đọc S3, ghi DynamoDB."
            },
            {
              "label": "Task Execution Role",
              "text": "IAM role cấp quyền cho <b>ECS</b> khi khởi động task: pull image từ ECR, ghi log, lấy secret để đưa vào container."
            },
            {
              "type": "table",
              "label": "So sánh Task Role và Task Execution Role",
              "columns": ["Role", "Cấp quyền cho", "Ví dụ"],
              "rows": [
                ["Task Role", "<b>Code trong container</b>", "Đọc S3, ghi DynamoDB."],
                ["Task Execution Role", "<b>ECS</b> khi khởi động task", "Pull image từ ECR, ghi log, lấy secret để đưa vào container."]
              ]
            }
          ]
        },
        {
          "label": "Quyền AWS cho Pod trên EKS",
          "text": "Các cơ chế quyết định một Pod được gọi những dịch vụ AWS nào. Cấp quyền theo từng Pod là cách đúng với nguyên tắc least privilege (chỉ cấp đúng quyền cần thiết).",
          "children": [
            {
              "label": "IRSA (IAM Roles for Service Accounts)",
              "text": "Cách cấp quyền AWS <b>theo từng Pod</b> trên EKS, tương đương Task Role của ECS. Bạn gán một IAM role cho một Kubernetes service account, thông qua OIDC provider (dịch vụ xác thực danh tính) của cluster; Pod dùng service account nào thì có quyền của role đó."
            },
            {
              "label": "EKS Pod Identity",
              "text": "Cách <b>mới hơn</b> của EKS với cùng mục đích như IRSA: gán IAM role cho service account để cấp quyền theo từng Pod."
            },
            {
              "label": "Instance profile của worker node",
              "text": "IAM role gắn vào EC2 làm node. Policy gắn ở đây thì <b>mọi Pod trên node</b> đều có quyền đó, nên vi phạm least privilege."
            },
            {
              "label": "Kubernetes RBAC",
              "text": "Cơ chế phân quyền <b>bên trong Kubernetes</b> (Role-Based Access Control). Nó chỉ kiểm soát quyền gọi Kubernetes API, không kiểm soát quyền vào S3, DynamoDB hay dịch vụ AWS khác."
            }
          ]
        }
      ]
    },
    {
      "title": "Scaling",
      "items": [
        {
          "label": "ECS Service Auto Scaling",
          "text": "Tính năng <b>tự tăng giảm số task</b> của một ECS service theo tải. Nó dùng Application Auto Scaling (dịch vụ scaling chung của AWS cho các tài nguyên không phải EC2).",
          "list": [
            "Hỗ trợ <b>target tracking</b> (giữ một metric quanh giá trị mục tiêu) hoặc <b>step scaling</b> (tăng giảm theo từng bậc khi metric vượt ngưỡng).",
            "Khi metric vượt ngưỡng, service tăng <b>desired count</b>."
          ],
          "children": [
            {
              "label": "Desired count",
              "text": "<b>Số task mà service cần giữ đang chạy</b>. Scaling một ECS service chính là thay đổi con số này."
            },
            {
              "label": "Metric dùng để scale",
              "text": "Scaling dựa trên metric <b>của ECS service</b>: ECSServiceAverageCPUUtilization, ECSServiceAverageMemoryUtilization, ALBRequestCountPerTarget. ALB và target group không có metric CPU utilization; metric CPU dùng để scale số task là của ECS service."
            },
            {
              "label": "Capacity Provider",
              "text": "Thành phần của ECS quản lý <b>hạ tầng chạy task</b> của cluster. Với kiểu chạy EC2, Service Auto Scaling chỉ tăng số task, còn Capacity Provider (cluster auto scaling) lo việc <b>thêm EC2 cho cluster</b> để có chỗ chạy các task đó."
            }
          ]
        },
        {
          "label": "Scaling trên EKS",
          "text": "Scaling trên EKS có <b>hai tầng</b> tách biệt: tầng Pod (thêm bản chạy của ứng dụng) và tầng node (thêm máy chủ để chứa Pod).",
          "children": [
            {
              "label": "HPA (Horizontal Pod Autoscaler)",
              "text": "Thành phần của Kubernetes <b>tự tăng giảm số Pod</b> theo metric như CPU. HPA chỉ tăng số Pod, không thêm node; khi node hết tài nguyên thì Pod mới bị <b>Pending</b>."
            },
            {
              "label": "Kubernetes Cluster Autoscaler",
              "text": "Thành phần <b>tự thêm bớt EC2 node</b>: khi có Pod Pending, nó chỉnh desired capacity của Auto Scaling Group thuộc node group; khi scale in, nó bỏ node thừa."
            },
            {
              "label": "Karpenter",
              "text": "Công cụ scaling node khác của Kubernetes: khi có Pod Pending, nó <b>tự launch node phù hợp</b> với nhu cầu của các Pod đó."
            },
            {
              "label": "CloudWatch alarm trên ASG của node group",
              "text": "Alarm theo CPU của EC2 trên Auto Scaling Group <b>không thấy Pod Pending</b>, nên không thêm node đúng lúc. Vì vậy tầng node cần Cluster Autoscaler hoặc Karpenter."
            }
          ]
        }
      ]
    },
    {
      "title": "Dịch vụ liên quan",
      "items": [
        {
          "label": "App Runner",
          "text": "Dịch vụ chạy <b>web service/API</b> từ container image hoặc source code với ít cấu hình nhất: tự lo load balancing, scaling, HTTPS.",
          "list": [
            "Không được S3 trigger trực tiếp.",
            "Luôn giữ instance sẵn, nên không hợp cho job nền ngắn chạy theo sự kiện."
          ]
        },
        {
          "label": "AWS Batch",
          "text": "Dịch vụ chạy <b>batch job</b> (việc xử lý theo lô, chạy xong thì dừng) trong container. Hợp cho tính toán batch quy mô lớn.",
          "children": [
            {
              "label": "Job queue",
              "text": "Hàng đợi nơi job được gửi vào và chờ tới lượt chạy."
            },
            {
              "label": "Job dependency",
              "text": "Khai báo job này chỉ chạy sau khi job khác đã xong."
            },
            {
              "label": "Compute environment",
              "text": "Hạ tầng mà Batch dùng để chạy job: EC2, Spot hoặc Fargate."
            }
          ]
        }
      ]
    }
  ],
  "tips": [
    {"q": "Chạy container mà không muốn quản lý server", "a": "<b>Fargate</b>."},
    {"q": "Đang dùng Kubernetes on-premises, chuyển lên AWS", "a": "<b>EKS</b>."},
    {
      "q": "Kubernetes on-premises, ít sửa code <b>và</b> ít vận hành nhất",
      "a": "<b>EKS + Fargate</b>. Loại ECS, EKS/ECS trên EC2."
    },
    {
      "q": "Kubernetes managed nhưng dữ liệu phải nằm trong data center",
      "a": "<b>EKS on Outposts</b>."
    },
    {"q": "Các task ECS cần chia sẻ file", "a": "<b>EFS</b>."},
    {
      "q": "Container cần persistent storage, fully managed",
      "a": "<b>ECS on Fargate + EFS</b>. Loại EKS managed node groups + EBS, S3, Lambda /tmp."
    },
    {"q": "Container ECS bị từ chối truy cập S3", "a": "sửa <b>Task Role</b>."},
    {"q": "ECS task không pull được image từ ECR", "a": "<b>Task Execution Role</b>."},
    {
      "q": "Pod EKS cần quyền AWS khác nhau (least privilege)",
      "a": "service account riêng + <b>IRSA</b> hoặc <b>EKS Pod Identity</b>. Loại gắn policy vào instance profile của node."
    },
    {
      "q": "ECS service cần scale theo CPU",
      "a": "<b>Service Auto Scaling</b> theo CPU utilization của ECS service. Loại metric CPU của ALB/target group."
    },
    {
      "q": "EKS dùng HPA, Pod Pending vì node đã đầy, ít vận hành nhất",
      "a": "<b>Cluster Autoscaler</b> hoặc <b>Karpenter</b>. Loại CloudWatch alarm CPU trên ASG, Lambda + eksctl tự viết, chuyển sang Fargate."
    },
    {
      "q": "Job nền ngắn chạy theo sự kiện (ví dụ file upload lên S3)",
      "a": "<b>Lambda</b>. Loại App Runner: không được S3 trigger trực tiếp và luôn giữ instance sẵn."
    },
    {
      "q": "Cron script đơn giản chạy trong container, ít công setup nhất",
      "a": "<b>EventBridge Scheduler + ECS task trên Fargate</b>. AWS Batch hợp cho tính toán batch quy mô lớn, cần setup nhiều hơn."
    }
  ],
  "compare": [
    {
      "name": "Lambda",
      "diff": "Hàm ngắn hạn theo sự kiện, tối đa 15 phút. Container phù hợp service chạy liên tục."
    }
  ]
});
