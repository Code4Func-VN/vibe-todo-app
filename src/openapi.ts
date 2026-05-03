export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Sổ Tay Việc Cần Làm — Todo API',
    version: '1.0.0',
    description:
      'REST API quản lý danh sách việc cần làm. Mọi response wrap trong `ApiResponse<T>`.',
  },
  servers: [{ url: 'http://localhost:4000' }],
  paths: {
    '/todos': {
      get: {
        summary: 'Lấy danh sách todos',
        parameters: [
          {
            name: 'completed',
            in: 'query',
            required: false,
            schema: { type: 'string', enum: ['true', 'false'] },
            description: 'Lọc theo trạng thái',
          },
          {
            name: 'priority',
            in: 'query',
            required: false,
            schema: { type: 'string', enum: ['low', 'medium', 'high'] },
            description: 'Lọc theo mức ưu tiên',
          },
        ],
        responses: {
          200: { $ref: '#/components/responses/TodoList' },
          400: { $ref: '#/components/responses/Error' },
        },
      },
      post: {
        summary: 'Tạo todo mới',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CreateTodoInput' },
            },
          },
        },
        responses: {
          201: { $ref: '#/components/responses/TodoResponse' },
          400: { $ref: '#/components/responses/Error' },
        },
      },
    },
    '/todos/{id}': {
      get: {
        summary: 'Lấy 1 todo theo id',
        parameters: [{ $ref: '#/components/parameters/IdPath' }],
        responses: {
          200: { $ref: '#/components/responses/TodoResponse' },
          400: { $ref: '#/components/responses/Error' },
          404: { $ref: '#/components/responses/Error' },
        },
      },
      put: {
        summary: 'Cập nhật một phần của todo',
        parameters: [{ $ref: '#/components/parameters/IdPath' }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/UpdateTodoInput' },
            },
          },
        },
        responses: {
          200: { $ref: '#/components/responses/TodoResponse' },
          400: { $ref: '#/components/responses/Error' },
          404: { $ref: '#/components/responses/Error' },
        },
      },
      delete: {
        summary: 'Xóa todo',
        parameters: [{ $ref: '#/components/parameters/IdPath' }],
        responses: {
          200: {
            description: 'Xóa thành công',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { type: 'null' },
                  },
                },
              },
            },
          },
          400: { $ref: '#/components/responses/Error' },
          404: { $ref: '#/components/responses/Error' },
        },
      },
    },
  },
  components: {
    parameters: {
      IdPath: {
        name: 'id',
        in: 'path',
        required: true,
        schema: { type: 'integer', minimum: 1 },
      },
    },
    schemas: {
      Todo: {
        type: 'object',
        required: [
          'id',
          'title',
          'description',
          'completed',
          'priority',
          'created_at',
          'updated_at',
        ],
        properties: {
          id: { type: 'integer', example: 1 },
          title: { type: 'string', example: 'Mua sữa' },
          description: { type: 'string', nullable: true, example: 'Sữa tươi không đường' },
          completed: { type: 'boolean', example: false },
          priority: { type: 'string', enum: ['low', 'medium', 'high'], example: 'medium' },
          created_at: { type: 'string', format: 'date-time', example: '2026-05-03 14:30:00' },
          updated_at: { type: 'string', format: 'date-time', example: '2026-05-03 14:30:00' },
        },
      },
      CreateTodoInput: {
        type: 'object',
        required: ['title'],
        properties: {
          title: { type: 'string', minLength: 1, example: 'Mua sữa' },
          description: { type: 'string', nullable: true, example: 'Sữa tươi không đường' },
          priority: { type: 'string', enum: ['low', 'medium', 'high'], example: 'medium' },
        },
      },
      UpdateTodoInput: {
        type: 'object',
        description: 'Phải có ít nhất 1 field',
        properties: {
          title: { type: 'string', minLength: 1 },
          description: { type: 'string', nullable: true },
          completed: { type: 'boolean' },
          priority: { type: 'string', enum: ['low', 'medium', 'high'] },
        },
      },
      TodoResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          data: { $ref: '#/components/schemas/Todo' },
        },
      },
      TodoListResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          data: { type: 'array', items: { $ref: '#/components/schemas/Todo' } },
        },
      },
      ErrorResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          error: { type: 'string', example: 'title is required' },
        },
      },
    },
    responses: {
      TodoResponse: {
        description: 'Todo object',
        content: {
          'application/json': { schema: { $ref: '#/components/schemas/TodoResponse' } },
        },
      },
      TodoList: {
        description: 'Array todos',
        content: {
          'application/json': { schema: { $ref: '#/components/schemas/TodoListResponse' } },
        },
      },
      Error: {
        description: 'Error response',
        content: {
          'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } },
        },
      },
    },
  },
} as const;
